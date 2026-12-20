const Deployment = require('../models/Deployment');
const Service = require('../models/Service');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/response');

async function listDeployments(query = {}) {
  const filter = {};
  if (query.service) filter.service = query.service;
  if (query.status) filter.status = query.status;
  if (query.environment) filter.environment = query.environment;

  if (query.from || query.to) {
    filter.deployedAt = {};
    if (query.from) filter.deployedAt.$gte = query.from;
    if (query.to) filter.deployedAt.$lte = query.to;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ version: regex }, { deployedBy: regex }, { notes: regex }];
  }

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Deployment.find(filter)
      .populate('service', 'name environment status owner')
      .sort({ deployedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Deployment.countDocuments(filter),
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

async function getDeploymentById(id) {
  const deployment = await Deployment.findById(id)
    .populate('service', 'name environment status owner')
    .lean();
  if (!deployment) {
    throw new AppError(404, 'DEPLOYMENT_NOT_FOUND', 'Deployment not found');
  }
  return deployment;
}

async function createDeployment(data) {
  const serviceExists = await Service.exists({ _id: data.service });
  if (!serviceExists) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Referenced service does not exist');
  }

  const created = await Deployment.create(data);
  return Deployment.findById(created._id)
    .populate('service', 'name environment status owner')
    .lean();
}

async function updateDeployment(id, data) {
  const updated = await Deployment.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  })
    .populate('service', 'name environment status owner')
    .lean();

  if (!updated) {
    throw new AppError(404, 'DEPLOYMENT_NOT_FOUND', 'Deployment not found');
  }
  return updated;
}

async function deleteDeployment(id) {
  const deleted = await Deployment.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError(404, 'DEPLOYMENT_NOT_FOUND', 'Deployment not found');
  }
  return { id };
}

module.exports = {
  listDeployments,
  getDeploymentById,
  createDeployment,
  updateDeployment,
  deleteDeployment,
};
