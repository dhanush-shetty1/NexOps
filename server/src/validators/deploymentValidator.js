const { z } = require('zod');
const { objectIdSchema, environments, deploymentStatuses } = require('./common');

const createDeploymentSchema = z.object({
  service: objectIdSchema,
  version: z.string().trim().min(1, 'Version is required').max(60),
  environment: z.enum(environments),
  deployedBy: z.string().trim().min(1, 'Deployed by is required').max(100),
  status: z.enum(deploymentStatuses).default('success'),
  notes: z.string().trim().max(1000).optional(),
  deployedAt: z.coerce.date().optional(),
});

const updateDeploymentSchema = z
  .object({
    version: z.string().trim().min(1).max(60).optional(),
    environment: z.enum(environments).optional(),
    deployedBy: z.string().trim().min(1).max(100).optional(),
    status: z.enum(deploymentStatuses).optional(),
    notes: z.string().trim().max(1000).optional(),
    deployedAt: z.coerce.date().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listDeploymentQuerySchema = z.object({
  service: objectIdSchema.optional(),
  status: z.enum(deploymentStatuses).optional(),
  environment: z.enum(environments).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  createDeploymentSchema,
  updateDeploymentSchema,
  listDeploymentQuerySchema,
};
