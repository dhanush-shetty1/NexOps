const { z } = require('zod');
const { objectIdSchema, incidentSeverities, incidentStatuses } = require('./common');

const createIncidentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  severity: z.enum(incidentSeverities),
  service: objectIdSchema,
  relatedDeployment: objectIdSchema.nullable().optional(),
});

const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
    severity: z.enum(incidentSeverities).optional(),
    status: z.enum(incidentStatuses).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const addNoteSchema = z.object({
  message: z.string().trim().min(1, 'Note message is required').max(1000),
});

const listIncidentQuerySchema = z.object({
  status: z.enum(incidentStatuses).optional(),
  severity: z.enum(incidentSeverities).optional(),
  service: objectIdSchema.optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const dashboardQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d']).default('30d'),
});

module.exports = {
  createIncidentSchema,
  updateIncidentSchema,
  addNoteSchema,
  listIncidentQuerySchema,
  dashboardQuerySchema,
};
