const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const serviceService = require('../services/serviceService');

const list = asyncHandler(async (req, res) => {
  const services = await serviceService.listServices(req.query);
  return sendSuccess(res, 200, services, 'Services retrieved');
});

const getById = asyncHandler(async (req, res) => {
  const service = await serviceService.getServiceById(req.params.id);
  return sendSuccess(res, 200, service, 'Service retrieved');
});

const create = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body);
  return sendSuccess(res, 201, service, 'Service created');
});

const update = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body);
  return sendSuccess(res, 200, service, 'Service updated');
});

const remove = asyncHandler(async (req, res) => {
  const result = await serviceService.deleteService(req.params.id);
  return sendSuccess(res, 200, result, 'Service deleted');
});

module.exports = { list, getById, create, update, remove };
