const Service = require('../models/Service');
const Incident = require('../models/Incident');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/response');

async function listServices(query = {}) {
  const filter = {};
  if (query.environment) filter.environment = query.environment;
  if (query.status) filter.status = query.status;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { owner: regex }];
  }
  return Service.find(filter).sort({ createdAt: -1 }).lean();
}

async function getServiceById(id) {
  const service = await Service.findById(id).lean();
  if (!service) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
  }
  return service;
}

async function createService(data) {
  const service = await Service.create(data);
  return service.toObject();
}

async function updateService(id, data) {
  const service = await Service.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!service) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
  }
  return service;
}

async function deleteService(id) {
  const service = await Service.findById(id).lean();
  if (!service) {
    throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found');
  }

  // Block deleting a service while it still has open or investigating incidents.
  const activeIncidents = await Incident.countDocuments({
    service: id,
    status: { $in: ['open', 'investigating'] },
  });
  if (activeIncidents > 0) {
    throw new AppError(
      409,
      'SERVICE_HAS_ACTIVE_INCIDENTS',
      `Cannot delete service with ${activeIncidents} unresolved incident(s)`
    );
  }

  await Service.findByIdAndDelete(id);
  return { id };
}

module.exports = {
  listServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
