const { z } = require('zod');
const { environments, serviceStatuses } = require('./common');

const optionalUrl = z
  .union([z.string().trim().url('Must be a valid URL'), z.literal('')])
  .optional();

const createServiceSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  description: z.string().trim().max(500).optional(),
  environment: z.enum(environments).default('production'),
  owner: z.string().trim().min(1, 'Owner is required').max(100),
  repoUrl: optionalUrl,
  status: z.enum(serviceStatuses).default('healthy'),
});

const updateServiceSchema = z
  .object({
    name: z.string().trim().min(1, 'Name cannot be empty').max(100).optional(),
    description: z.string().trim().max(500).optional(),
    environment: z.enum(environments).optional(),
    owner: z.string().trim().min(1, 'Owner cannot be empty').max(100).optional(),
    repoUrl: optionalUrl,
    status: z.enum(serviceStatuses).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listServiceQuerySchema = z.object({
  environment: z.enum(environments).optional(),
  status: z.enum(serviceStatuses).optional(),
  search: z.string().trim().max(100).optional(),
});

module.exports = {
  createServiceSchema,
  updateServiceSchema,
  listServiceQuerySchema,
};
