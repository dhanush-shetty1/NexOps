const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const deploymentService = require('../services/deploymentService');

const list = asyncHandler(async (req, res) => {
  const result = await deploymentService.listDeployments(req.query);
  return sendSuccess(res, 200, result, 'Deployments retrieved');
});

const getById = asyncHandler(async (req, res) => {
  const deployment = await deploymentService.getDeploymentById(req.params.id);
  return sendSuccess(res, 200, deployment, 'Deployment retrieved');
});

const create = asyncHandler(async (req, res) => {
  const deployment = await deploymentService.createDeployment(req.body);
  return sendSuccess(res, 201, deployment, 'Deployment created');
});

const update = asyncHandler(async (req, res) => {
  const deployment = await deploymentService.updateDeployment(req.params.id, req.body);
  return sendSuccess(res, 200, deployment, 'Deployment updated');
});

const remove = asyncHandler(async (req, res) => {
  const result = await deploymentService.deleteDeployment(req.params.id);
  return sendSuccess(res, 200, result, 'Deployment deleted');
});

module.exports = { list, getById, create, update, remove };
