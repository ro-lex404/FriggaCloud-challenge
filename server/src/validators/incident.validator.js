import { z } from 'zod';
import { SEVERITIES, STATUSES } from '../models/Incident.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  service: z.string().trim().min(2, 'Service name is required').max(80),
  severity: z.enum(SEVERITIES).optional().default('SEV3'),
  status: z.enum(STATUSES).optional().default('Open'),
  assignee: z.string().trim().max(80).optional(),
  runbook: z
    .string()
    .regex(objectIdRegex, 'Invalid runbook ID')
    .nullable()
    .optional(),
});

export const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    description: z.string().trim().min(10).max(2000).optional(),
    service: z.string().trim().min(2).max(80).optional(),
    severity: z.enum(SEVERITIES).optional(),
    status: z.enum(STATUSES).optional(),
    assignee: z.string().trim().max(80).optional(),
    runbook: z.string().regex(objectIdRegex, 'Invalid runbook ID').nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const addTimelineEntrySchema = z.object({
  message: z.string().trim().min(2, 'Update message cannot be empty').max(1000),
  type: z.enum(['note', 'status_change', 'action']).optional().default('note'),
});
