import { z } from 'zod';

export const createTenantSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Site name must be at least 2 characters').max(100),
    slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers and hyphens'),
    eventType: z.enum(['CONFERENCE', 'WEBINAR', 'EXPO', 'MEETUP', 'FESTIVAL']).optional(),
    templateKey: z.string().optional(),
  }),
});

export const updateTenantSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    domain: z.string().optional().nullable(),
    eventType: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'SUSPENDED']).optional(),
  }),
});

export const togglePublishSchema = z.object({
  body: z.object({
    publish: z.boolean({ required_error: 'Publish status is required' }),
  }),
});

export default {
  createTenantSchema,
  updateTenantSchema,
  togglePublishSchema,
};
