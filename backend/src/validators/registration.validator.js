import { z } from 'zod';

export const publicRegisterSchema = z.object({
  body: z.object({
    attendeeName: z.string().min(2, 'Name must be at least 2 characters'),
    attendeeEmail: z.string().email('Please provide a valid email address'),
    attendeePhone: z.string().optional().nullable(),
    attendeeOrg: z.string().optional().nullable(),
    ticketType: z.enum(['STANDARD', 'VIP', 'EXECUTIVE', 'EARLY_BIRD', 'ALL_ACCESS']).optional(),
    customResponses: z.record(z.any()).optional(),
  }),
});

export const checkInSchema = z.object({
  body: z.object({
    checkedIn: z.boolean({ required_error: 'Checked in status is required' }),
  }),
});

export default {
  publicRegisterSchema,
  checkInSchema,
};
