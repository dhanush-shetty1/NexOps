require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Service = require('./models/Service');
const Deployment = require('./models/Deployment');
const Incident = require('./models/Incident');

function daysAgo(days, extraHours = 0) {
  return new Date(Date.now() - days * 86400000 - extraHours * 3600000);
}

async function seed() {
  await connectDB();

  await Promise.all([
    Incident.deleteMany({}),
    Deployment.deleteMany({}),
    Service.deleteMany({}),
  ]);

  const services = await Service.insertMany([
    {
      name: 'auth-api',
      description: 'OAuth2 and JWT authentication gateway',
      environment: 'production',
      owner: 'Platform Security',
      repoUrl: 'https://github.com/nexops/auth-api',
      status: 'healthy',
    },
    {
      name: 'billing-worker',
      description: 'Async invoice generation and Stripe webhooks',
      environment: 'production',
      owner: 'Revenue Systems',
      repoUrl: 'https://github.com/nexops/billing-worker',
      status: 'degraded',
    },
    {
      name: 'search-indexer',
      description: 'Full-text document ingestion pipeline',
      environment: 'staging',
      owner: 'Data Infra',
      repoUrl: 'https://github.com/nexops/search-indexer',
      status: 'healthy',
    },
    {
      name: 'notifications-svc',
      description: 'Email, Slack, and webhook fanout service',
      environment: 'production',
      owner: 'Core Comms',
      repoUrl: 'https://github.com/nexops/notifications-svc',
      status: 'down',
    },
    {
      name: 'web-edge-proxy',
      description: 'TLS termination and routing proxy',
      environment: 'production',
      owner: 'SRE Team',
      repoUrl: 'https://github.com/nexops/web-edge-proxy',
      status: 'healthy',
    },
    {
      name: 'feature-flags',
      description: 'Dynamic rollout configuration service',
      environment: 'dev',
      owner: 'Developer Experience',
      repoUrl: 'https://github.com/nexops/feature-flags',
      status: 'healthy',
    },
  ]);

  const byName = Object.fromEntries(services.map((s) => [s.name, s]));

  const deployments = await Deployment.insertMany([
    { service: byName['auth-api']._id, version: 'v2.4.1', environment: 'production', deployedBy: 'Dhanush', status: 'success', notes: 'Routine token TTL tweak', deployedAt: daysAgo(1) },
    { service: byName['billing-worker']._id, version: 'v1.12.0', environment: 'production', deployedBy: 'Priya', status: 'failed', notes: 'Retry queue timeout spike', deployedAt: daysAgo(2) },
    { service: byName['billing-worker']._id, version: 'v1.11.4', environment: 'production', deployedBy: 'Priya', status: 'rolled_back', notes: 'Rolled back after latency alert', deployedAt: daysAgo(2, 1) },
    { service: byName['notifications-svc']._id, version: 'v3.0.0', environment: 'production', deployedBy: 'Arjun', status: 'failed', notes: 'SMTP pool exhaustion', deployedAt: daysAgo(3) },
    { service: byName['web-edge-proxy']._id, version: 'v1.8.2', environment: 'production', deployedBy: 'Dhanush', status: 'success', notes: 'HTTP/3 header optimization', deployedAt: daysAgo(4) },
    { service: byName['search-indexer']._id, version: 'v0.9.5', environment: 'staging', deployedBy: 'Meera', status: 'success', notes: 'Batch size increased to 500', deployedAt: daysAgo(5) },
    { service: byName['feature-flags']._id, version: 'v1.3.0', environment: 'dev', deployedBy: 'Dhanush', status: 'success', notes: 'Added percentage rollout UI', deployedAt: daysAgo(6) },
    { service: byName['auth-api']._id, version: 'v2.4.0', environment: 'production', deployedBy: 'Priya', status: 'success', notes: 'Key rotation support', deployedAt: daysAgo(10) },
    { service: byName['web-edge-proxy']._id, version: 'v1.8.1', environment: 'production', deployedBy: 'Arjun', status: 'success', notes: 'Security patch', deployedAt: daysAgo(14) },
    { service: byName['search-indexer']._id, version: 'v0.9.4', environment: 'staging', deployedBy: 'Meera', status: 'rolled_back', notes: 'Schema mismatch on legacy docs', deployedAt: daysAgo(18) },
    { service: byName['billing-worker']._id, version: 'v1.11.3', environment: 'production', deployedBy: 'Priya', status: 'success', notes: 'Idempotency fix', deployedAt: daysAgo(21) },
    { service: byName['auth-api']._id, version: 'v2.3.9', environment: 'production', deployedBy: 'Dhanush', status: 'success', notes: 'Observability metrics', deployedAt: daysAgo(25) },
  ]);

  await Incident.insertMany([
    {
      title: 'SMTP pool exhaustion in notifications-svc',
      description: 'Outbound notification workers are timing out after v3.0.0 rollout.',
      severity: 'critical',
      status: 'open',
      service: byName['notifications-svc']._id,
      relatedDeployment: deployments[3]._id,
      timeline: [{ message: 'Incident opened (critical severity)', createdAt: daysAgo(3) }],
      createdAt: daysAgo(3),
    },
    {
      title: 'Elevated invoice retry latency',
      description: 'Billing webhook queue depth climbed above 4k messages.',
      severity: 'high',
      status: 'investigating',
      service: byName['billing-worker']._id,
      relatedDeployment: deployments[1]._id,
      timeline: [
        { message: 'Incident opened (high severity)', createdAt: daysAgo(2) },
        { message: 'Status changed to investigating', createdAt: daysAgo(1, 20) },
        { message: 'Scaled worker replicas from 2 to 6', createdAt: daysAgo(1, 18) },
      ],
      createdAt: daysAgo(2),
    },
    {
      title: 'Staging search lag after batch update',
      description: 'Transient indexing delay resolved by reverting v0.9.4.',
      severity: 'medium',
      status: 'resolved',
      service: byName['search-indexer']._id,
      relatedDeployment: deployments[9]._id,
      timeline: [
        { message: 'Incident opened (medium severity)', createdAt: daysAgo(18) },
        { message: 'Status changed to investigating', createdAt: daysAgo(18, -1) },
        { message: 'Status changed to resolved', createdAt: daysAgo(18, -4) },
      ],
      createdAt: daysAgo(18),
      resolvedAt: daysAgo(18, -4),
    },
    {
      title: 'Minor 502 spike during edge proxy reload',
      description: 'Short 90-second blip during TLS certificate rotation.',
      severity: 'low',
      status: 'resolved',
      service: byName['web-edge-proxy']._id,
      relatedDeployment: deployments[8]._id,
      timeline: [
        { message: 'Incident opened (low severity)', createdAt: daysAgo(14) },
        { message: 'Status changed to investigating', createdAt: daysAgo(14, -1) },
        { message: 'Status changed to resolved', createdAt: daysAgo(14, -2) },
      ],
      createdAt: daysAgo(14),
      resolvedAt: daysAgo(14, -2),
    },
  ]);

  process.stdout.write(
    `Seeded ${services.length} services, ${deployments.length} deployments, and 4 incidents.\n`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  process.stderr.write(`Seed failed: ${err.message}\n`);
  process.exit(1);
});
