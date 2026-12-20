const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const incidentService = require('../services/incidentService');

const list = asyncHandler(async (req, res) => {
  const result = await incidentService.listIncidents(req.query);
  return sendSuccess(res, 200, result, 'Incidents retrieved');
});

const getById = asyncHandler(async (req, res) => {
  const incident = await incidentService.getIncidentById(req.params.id);
  return sendSuccess(res, 200, incident, 'Incident retrieved');
});

const create = asyncHandler(async (req, res) => {
  const incident = await incidentService.createIncident(req.body);
  return sendSuccess(res, 201, incident, 'Incident created');
});

const update = asyncHandler(async (req, res) => {
  const incident = await incidentService.updateIncident(req.params.id, req.body);
  return sendSuccess(res, 200, incident, 'Incident updated');
});

const addNote = asyncHandler(async (req, res) => {
  const incident = await incidentService.addIncidentNote(req.params.id, req.body.message);
  return sendSuccess(res, 201, incident, 'Timeline note added');
});

const remove = asyncHandler(async (req, res) => {
  const result = await incidentService.deleteIncident(req.params.id);
  return sendSuccess(res, 200, result, 'Incident deleted');
});

module.exports = { list, getById, create, update, addNote, remove };
