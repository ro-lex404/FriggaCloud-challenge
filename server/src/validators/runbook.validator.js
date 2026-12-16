import { z } from 'zod';

export const createRunbookSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  service: z.string().trim().min(2, 'Service name is required').max(80),
  summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(500),
  steps: z
    .array(z.string().trim().min(1, 'Step cannot be empty'))
    .min(1, 'Provide at least one troubleshooting step'),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
});

export const updateRunbookSchema = createRunbookSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);
