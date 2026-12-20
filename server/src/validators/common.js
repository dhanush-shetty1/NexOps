const { z } = require('zod');

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid 24-character ObjectId');

const idParamSchema = z.object({
  id: objectIdSchema,
});

const environments = ['dev', 'staging', 'production'];
const serviceStatuses = ['healthy', 'degraded', 'down'];
const deploymentStatuses = ['success', 'failed', 'rolled_back'];
const incidentSeverities = ['low', 'medium', 'high', 'critical'];
const incidentStatuses = ['open', 'investigating', 'resolved'];

module.exports = {
  objectIdSchema,
  idParamSchema,
  environments,
  serviceStatuses,
  deploymentStatuses,
  incidentSeverities,
  incidentStatuses,
};
