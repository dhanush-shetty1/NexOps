const Incident = require('../models/Incident');
const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/response');

// Strictly enforce forward-only workflow transitions.
const ALLOWED_TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved'],
  resolved: [],
};

async function listIncidents(query = {}) {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.severity) filter.severity = query.severity;
  if (query.service) filter.service = query.service;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Incident.find(filter)
      .populate('service', 'name environment status owner')
      .populate('relatedDeployment', 'version status deployedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Incident.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

async function getIncidentById(id) {
  const incident = await Incident.findById(id)
    .populate('service', 'name environment status owner')
    .populate('relatedDeployment', 'version status environment deployedBy deployedAt')
    .lean();

  if (!incident) {
    throw new AppError(404, 'INCIDENT_NOT_FOUND', 'Incident not found');
  }
  return incident;
}

async function createIncident(data) {
  const serviceExists = await Service.exists({ _id: data.service });
  if (!serviceExists) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Referenced service does not exist');
  }

  if (data.relatedDeployment) {
    const depExists = await Deployment.exists({ _id: data.relatedDeployment });
    if (!depExists) {
      throw new AppError(404, 'DEPLOYMENT_NOT_FOUND', 'Referenced deployment does not exist');
    }
  }

  const created = await Incident.create({
    ...data,
    status: 'open',
    timeline: [{ message: `Incident opened (${data.severity} severity)`, createdAt: new Date() }],
  });

  return getIncidentById(created._id);
}

async function updateIncident(id, data) {
  const incident = await Incident.findById(id);
  if (!incident) {
    throw new AppError(404, 'INCIDENT_NOT_FOUND', 'Incident not found');
  }

  if (data.status && data.status !== incident.status) {
    const allowed = ALLOWED_TRANSITIONS[incident.status] || [];
    if (!allowed.includes(data.status)) {
      throw new AppError(
        409,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition incident from "${incident.status}" to "${data.status}"`
      );
    }

    incident.status = data.status;
    incident.timeline.push({
      message: `Status changed to ${data.status}`,
      createdAt: new Date(),
    });

    if (data.status === 'resolved') {
      incident.resolvedAt = new Date();
    }
  }

  if (data.title !== undefined) incident.title = data.title;
  if (data.description !== undefined) incident.description = data.description;
  if (data.severity !== undefined) incident.severity = data.severity;

  await incident.save();
  return getIncidentById(incident._id);
}

async function addIncidentNote(id, message) {
  const incident = await Incident.findById(id);
  if (!incident) {
    throw new AppError(404, 'INCIDENT_NOT_FOUND', 'Incident not found');
  }

  incident.timeline.push({ message, createdAt: new Date() });
  await incident.save();
  return getIncidentById(incident._id);
}

async function deleteIncident(id) {
  const deleted = await Incident.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError(404, 'INCIDENT_NOT_FOUND', 'Incident not found');
  }
  return { id };
}

module.exports = {
  ALLOWED_TRANSITIONS,
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addIncidentNote,
  deleteIncident,
};
