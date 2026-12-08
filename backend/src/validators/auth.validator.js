import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
    email: z.string().email('Please provide a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password cannot exceed 100 characters'),
    role: z.enum(['ORGANIZER', 'ATTENDEE']).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Please provide a valid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Please provide a valid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password cannot exceed 100 characters'),
  }),
});

export const verifyEmailSchema = z.object({
  query: z.object({
    token: z.string().min(1, 'Verification token is required').optional(),
  }).optional(),
  body: z.object({
    token: z.string().min(1, 'Verification token is required').optional(),
  }).optional(),
});

export const resendVerificationSchema = z.object({
  body: z.object({
    email: z.string().email('Please provide a valid email address'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100, 'Password cannot exceed 100 characters'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
    phone: z.string().max(30).optional().nullable(),
    bio: z.string().max(500).optional().nullable(),
    timezone: z.string().max(50).optional().nullable(),
    avatarUrl: z.string().max(1000).optional().nullable(),
  }),
});

export const updateUserStatusSchema = z.object({
  body: z.object({
    status: z.enum(['ACTIVE', 'SUSPENDED', 'PENDING'], {
      required_error: 'Status is required and must be ACTIVE, SUSPENDED, or PENDING',
    }),
  }),
  params: z.object({
    userId: z.string().min(1, 'User ID is required'),
  }),
});

export const updateUserRoleSchema = z.object({
  body: z.object({
    role: z.enum(['SUPER_ADMIN', 'ORGANIZER', 'ATTENDEE'], {
      required_error: 'Role is required and must be SUPER_ADMIN, ORGANIZER, or ATTENDEE',
    }),
  }),
  params: z.object({
    userId: z.string().min(1, 'User ID is required'),
  }),
});

export default {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  changePasswordSchema,
  updateProfileSchema,
  updateUserStatusSchema,
  updateUserRoleSchema,
};
