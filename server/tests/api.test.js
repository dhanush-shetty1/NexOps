const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
const app = require('../src/app');
const Service = require('../src/models/Service');
const Deployment = require('../src/models/Deployment');
const Incident = require('../src/models/Incident');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Promise.all([
    Incident.deleteMany({}),
    Deployment.deleteMany({}),
    Service.deleteMany({}),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Health endpoint', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('returns 404 for unknown route', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Services API', () => {
  it('creates, lists, updates, and deletes a service', async () => {
    const created = await request(app).post('/api/v1/services').send({
      name: 'payments-api',
      description: 'Handles checkouts',
      environment: 'production',
      owner: 'FinTech',
      repoUrl: 'https://github.com/nexops/payments-api',
      status: 'healthy',
    });

    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);
    const id = created.body.data._id;

    const list = await request(app).get('/api/v1/services?environment=production&search=pay');
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const updated = await request(app).patch(`/api/v1/services/${id}`).send({ status: 'degraded' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('degraded');

    const deleted = await request(app).delete(`/api/v1/services/${id}`);
    expect(deleted.status).toBe(200);

    const after = await request(app).get(`/api/v1/services/${id}`);
    expect(after.status).toBe(404);
  });

  it('returns 400 on invalid service payload and invalid ObjectId', async () => {
    const badCreate = await request(app).post('/api/v1/services').send({ name: '' });
    expect(badCreate.status).toBe(400);
    expect(badCreate.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(badCreate.body.error.details)).toBe(true);

    const badId = await request(app).get('/api/v1/services/not-an-id');
    expect(badId.status).toBe(400);
    expect(badId.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 409 on duplicate service name', async () => {
    const payload = { name: 'dup-svc', owner: 'SRE', environment: 'dev' };
    await request(app).post('/api/v1/services').send(payload);
    const dup = await request(app).post('/api/v1/services').send(payload);
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('DUPLICATE_KEY');
  });

  it('blocks deleting a service with active incidents (409)', async () => {
    const svc = await Service.create({
      name: 'core-api',
      owner: 'Core',
      environment: 'production',
    });
    await Incident.create({
      title: 'Outage',
      description: 'Down',
      severity: 'critical',
      status: 'open',
      service: svc._id,
    });

    const res = await request(app).delete(`/api/v1/services/${svc._id}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SERVICE_HAS_ACTIVE_INCIDENTS');
  });
});

describe('Deployments API', () => {
  it('verifies referenced service exists and supports pagination', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const missing = await request(app).post('/api/v1/deployments').send({
      service: missingId,
      version: 'v1.0.0',
      environment: 'production',
      deployedBy: 'Dhanush',
    });
    expect(missing.status).toBe(404);

    const svc = await Service.create({ name: 'web', owner: 'UI', environment: 'production' });
    const created = await request(app).post('/api/v1/deployments').send({
      service: svc._id.toString(),
      version: 'v1.0.1',
      environment: 'production',
      deployedBy: 'Dhanush',
      status: 'success',
    });
    expect(created.status).toBe(201);

    const list = await request(app).get('/api/v1/deployments?page=1&limit=10');
    expect(list.status).toBe(200);
    expect(list.body.data.items).toHaveLength(1);
    expect(list.body.data.pagination.total).toBe(1);
  });
});

describe('Incidents API and transitions', () => {
  it('enforces open -> investigating -> resolved only and records timeline notes', async () => {
    const svc = await Service.create({ name: 'auth', owner: 'Sec', environment: 'production' });
    const created = await request(app).post('/api/v1/incidents').send({
      title: 'Token errors',
      description: 'High 401 rate',
      severity: 'high',
      service: svc._id.toString(),
    });
    expect(created.status).toBe(201);
    const id = created.body.data._id;
    expect(created.body.data.timeline).toHaveLength(1);

    // Skipping directly to resolved must be rejected.
    const skip = await request(app).patch(`/api/v1/incidents/${id}`).send({ status: 'resolved' });
    expect(skip.status).toBe(409);
    expect(skip.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    const investigating = await request(app)
      .patch(`/api/v1/incidents/${id}`)
      .send({ status: 'investigating' });
    expect(investigating.status).toBe(200);
    expect(investigating.body.data.status).toBe('investigating');

    const note = await request(app)
      .post(`/api/v1/incidents/${id}/notes`)
      .send({ message: 'Checked Redis cluster' });
    expect(note.status).toBe(201);
    expect(note.body.data.timeline.length).toBeGreaterThanOrEqual(3);

    const resolved = await request(app)
      .patch(`/api/v1/incidents/${id}`)
      .send({ status: 'resolved' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.status).toBe('resolved');
    expect(resolved.body.data.resolvedAt).toBeTruthy();

    // Reopening a resolved incident must be rejected.
    const reopen = await request(app).patch(`/api/v1/incidents/${id}`).send({ status: 'open' });
    expect(reopen.status).toBe(409);
  });
});

describe('Dashboard summary API', () => {
  it('aggregates seeded-like counts accurately', async () => {
    const svc1 = await Service.create({
      name: 'svc-1',
      owner: 'Team A',
      environment: 'production',
      status: 'healthy',
    });
    const svc2 = await Service.create({
      name: 'svc-2',
      owner: 'Team B',
      environment: 'production',
      status: 'degraded',
    });

    await Deployment.insertMany([
      {
        service: svc1._id,
        version: 'v1.0.0',
        environment: 'production',
        deployedBy: 'A',
        status: 'success',
        deployedAt: new Date(),
      },
      {
        service: svc2._id,
        version: 'v1.0.1',
        environment: 'production',
        deployedBy: 'B',
        status: 'failed',
        deployedAt: new Date(),
      },
    ]);

    await Incident.create({
      title: 'Latency spike',
      description: 'Slow responses',
      severity: 'high',
      status: 'open',
      service: svc2._id,
    });

    const res = await request(app).get('/api/v1/dashboard/summary?range=30d');
    expect(res.status).toBe(200);
    expect(res.body.data.stats.totalServices).toBe(2);
    expect(res.body.data.stats.deploymentsWeek).toBe(2);
    expect(res.body.data.stats.successRate).toBe(50);
    expect(res.body.data.stats.openIncidents).toBe(1);
    expect(res.body.data.platformHealthPercent).toBe(50);
    expect(res.body.data.degradedServices).toHaveLength(1);
    expect(res.body.data.openIncidentsBySeverity.find((s) => s.severity === 'high').count).toBe(1);
  });
});
