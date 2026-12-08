import crypto from 'crypto';
import { prisma } from '../config/prisma.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { EmailService } from './email.service.js';
import { ENV } from '../config/env.js';

// ─── Helper: resolve an env-credential account ─────────────────────────────
// Checks whether the supplied email+password matches one of the two seeded
// accounts defined in the backend .env.  Returns the matching role string or
// null.  Plain-string comparison is intentional here because we're comparing
// against env vars that the developer controls; bcrypt is used for all DB-
// stored user passwords.
function isConfiguredSecret(value) {
  return Boolean(
    value &&
    typeof value === 'string' &&
    value.trim().length >= 8 &&
    !value.startsWith('REPLACE_WITH_') &&
    !value.startsWith('your_')
  );
}

function resolveEnvCredential(email, password) {
  if (
    ENV.ADMIN_EMAIL &&
    isConfiguredSecret(ENV.ADMIN_PASSWORD) &&
    email === ENV.ADMIN_EMAIL.toLowerCase().trim() &&
    password === ENV.ADMIN_PASSWORD
  ) {
    return 'SUPER_ADMIN';
  }
  if (
    ENV.ORGANIZER_EMAIL &&
    isConfiguredSecret(ENV.ORGANIZER_PASSWORD) &&
    email === ENV.ORGANIZER_EMAIL.toLowerCase().trim() &&
    password === ENV.ORGANIZER_PASSWORD
  ) {
    return 'ORGANIZER';
  }
  return null;
}

// ─── Helper: upsert the seeded account into the DB ──────────────────────────
// Ensures the env-credential user always has an up-to-date DB row so that the
// rest of the platform (tenants, audit logs, etc.) can reference a real user
// ID.  The password hash stored here mirrors the env password but is NEVER
// returned to the client.
async function upsertEnvUser({ email, password, role }) {
  const cleanEmail = email.toLowerCase().trim();
  const passwordHash = await hashPassword(password);

  const defaultName = role === 'SUPER_ADMIN' ? 'Super Admin' : 'Platform Organizer';

  const user = await prisma.user.upsert({
    where: { email: cleanEmail },
    update: { passwordHash, role, status: 'ACTIVE', isEmailVerified: true },
    create: {
      email: cleanEmail,
      name: defaultName,
      passwordHash,
      role,
      status: 'ACTIVE',
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      isEmailVerified: true,
      avatarUrl: true,
      phone: true,
      bio: true,
      timezone: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return user;
}

export class AuthService {
  /**
   * Register a new user (Organizer or Attendee)
   */
  static async registerUser({ name, email, password, role = 'ORGANIZER', autoVerify = false }) {
    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      const error = new Error('An account with this email address already exists');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await hashPassword(password);
    const assignedRole = role === 'SUPER_ADMIN' ? 'ORGANIZER' : role; // Disallow self-registering as Super Admin

    // Generate email verification token (valid for 24 hours)
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: assignedRole,
        status: 'ACTIVE',
        isEmailVerified: autoVerify,
        emailVerifiedAt: autoVerify ? new Date() : null,
        emailVerificationToken: autoVerify ? null : verificationToken,
        emailVerificationExpires: autoVerify ? null : verificationExpires,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        isEmailVerified: true,
        avatarUrl: true,
        phone: true,
        bio: true,
        timezone: true,
        createdAt: true,
      },
    });

    // Auto-create starter website if user registered as ORGANIZER
    if (assignedRole === 'ORGANIZER') {
      try {
        const cleanName = user.name.split(' ')[0] || 'My';
        const cleanSlug = `${cleanName.toLowerCase()}-summit-${Date.now().toString(36).substring(3)}`;
        await prisma.tenant.create({
          data: {
            ownerUserId: user.id,
            name: `${cleanName}'s Tech Summit`,
            slug: cleanSlug,
            eventType: 'CONFERENCE',
            status: 'PUBLISHED',
            isPublished: true,
            event: {
              create: {
                title: `${cleanName}'s Tech Summit 2026`,
                tagline: 'The annual gathering for tech leaders, builders, and software innovators.',
                type: 'CONFERENCE',
                startAt: new Date(Date.now() + 30 * 86400000),
                endAt: new Date(Date.now() + 32 * 86400000),
                venueName: 'Grand Innovation Center',
              },
            },
            themeConfig: {
              create: {
                templateKey: 'tech-summit',
                primaryColor: '#2563eb',
                secondaryColor: '#0f172a',
                heroTitle: `${cleanName}'s Tech Summit 2026`,
                heroSubtitle: 'The annual gathering for tech leaders, builders, and software innovators.',
                heroCtaText: 'Claim Your Pass',
              },
            },
          },
        });
      } catch (err) {
        console.warn('Notice: Starter tenant skipped:', err.message);
      }
    }

    // Dispatch verification and welcome emails asynchronously (non-blocking)
    if (!autoVerify) {
      EmailService.sendVerificationEmail({
        user,
        token: verificationToken,
      }).catch((err) => console.warn('Verification email dispatch failed:', err.message));
    }
    EmailService.sendWelcomeEmail(user).catch((err) => console.warn('Welcome email dispatch failed:', err.message));

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_REGISTERED',
        entityType: 'User',
        entityId: user.id,
        details: JSON.stringify({ email: user.email, role: user.role }),
      },
    }).catch(() => {});

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const token = signToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    return { user, token, refreshToken };
  }

  /**
   * Sign in with email and password.
   *
   * Authentication priority:
   *  1. If the submitted email+password matches a seeded .env credential account
   *     (ADMIN or ORGANIZER), authenticate immediately against those env values
   *     and upsert the corresponding DB row so the rest of the platform has a
   *     real user ID to reference.
   *  2. Otherwise fall through to the normal DB-based bcrypt validation.
   */
  static async loginUser({ email, password, ipAddress, userAgent }) {
    const cleanEmail = email.toLowerCase().trim();

    // ── 1. Check env-defined seeded credentials first ──────────────────────
    const envRole = resolveEnvCredential(cleanEmail, password);
    if (envRole) {
      // Upsert DB row to keep it in sync with the env credentials
      const envUser = await upsertEnvUser({
        email: cleanEmail,
        password,
        role: envRole,
      });

      // Record lastLoginAt
      await prisma.user.update({
        where: { id: envUser.id },
        data: { lastLoginAt: new Date() },
      });

      // Audit log
      await prisma.auditLog.create({
        data: {
          userId: envUser.id,
          action: 'USER_LOGIN',
          entityType: 'User',
          entityId: envUser.id,
          ipAddress: ipAddress || null,
          userAgent: userAgent || null,
        },
      }).catch(() => {});

      const tokenPayload = { id: envUser.id, email: envUser.email, role: envUser.role };
      const token = signToken(tokenPayload);
      const refreshToken = signRefreshToken(tokenPayload);

      const safeUser = {
        id: envUser.id,
        name: envUser.name,
        email: envUser.email,
        role: envUser.role,
        status: envUser.status,
        isEmailVerified: envUser.isEmailVerified,
        avatarUrl: envUser.avatarUrl,
        phone: envUser.phone,
        bio: envUser.bio,
        timezone: envUser.timezone,
        lastLoginAt: new Date(),
        createdAt: envUser.createdAt,
      };

      return { user: safeUser, token, refreshToken };
    }

    // ── 2. Normal DB-based authentication ──────────────────────────────────
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      const error = new Error('Invalid email or password credentials');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'SUSPENDED') {
      const error = new Error('Your account is suspended. Please contact platform administration.');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      const error = new Error('Invalid email or password credentials');
      error.statusCode = 401;
      throw error;
    }

    // Update lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_LOGIN',
        entityType: 'User',
        entityId: user.id,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    }).catch(() => {});

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const token = signToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      bio: user.bio,
      timezone: user.timezone,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };

    return { user: safeUser, token, refreshToken };
  }

  /**
   * Get current user profile by ID
   */
  static async getCurrentUser(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        isEmailVerified: true,
        emailVerifiedAt: true,
        avatarUrl: true,
        phone: true,
        bio: true,
        timezone: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    return user;
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId, data) {
    const { name, phone, bio, timezone, avatarUrl } = data;

    const updatePayload = {};
    if (name !== undefined) updatePayload.name = name.trim();
    if (phone !== undefined) updatePayload.phone = phone ? phone.trim() : null;
    if (bio !== undefined) updatePayload.bio = bio ? bio.trim() : null;
    if (timezone !== undefined) updatePayload.timezone = timezone ? timezone.trim() : 'UTC';
    if (avatarUrl !== undefined) updatePayload.avatarUrl = avatarUrl ? avatarUrl.trim() : null;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updatePayload,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        isEmailVerified: true,
        avatarUrl: true,
        phone: true,
        bio: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  /**
   * Change user password
   */
  static async changeUserPassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // Notify user of password change
    EmailService.sendPasswordChangedEmail(user).catch(() => {});

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'PASSWORD_CHANGED',
        entityType: 'User',
        entityId: userId,
      },
    }).catch(() => {});

    return { success: true, message: 'Password updated successfully' };
  }

  /**
   * Send Email Verification Link
   */
  static async sendVerificationEmail(email) {
    const cleanEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      // Return true to avoid email enumeration
      return { sent: true };
    }

    if (user.isEmailVerified) {
      const error = new Error('Email address is already verified');
      error.statusCode = 400;
      throw error;
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: verificationToken,
        emailVerificationExpires: verificationExpires,
      },
    });

    await EmailService.sendVerificationEmail({
      user,
      token: verificationToken,
    });

    return { sent: true };
  }

  /**
   * Verify Email Address with Token
   */
  static async verifyEmailToken(token) {
    if (!token) {
      const error = new Error('Verification token is required');
      error.statusCode = 400;
      throw error;
    }

    const user = await prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      const error = new Error('Invalid or expired verification token');
      error.statusCode = 400;
      throw error;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        emailVerificationToken: null,
        emailVerificationExpires: null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isEmailVerified: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'EMAIL_VERIFIED',
        entityType: 'User',
        entityId: user.id,
      },
    }).catch(() => {});

    return updatedUser;
  }

  /**
   * Request Password Reset Link (Forgot Password)
   */
  static async requestPasswordReset(email) {
    const cleanEmail = email.toLowerCase().trim();
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      // If it matches an env credential user, upsert them into DB so they have a record to reset
      if (
        (ENV.ADMIN_EMAIL && cleanEmail === ENV.ADMIN_EMAIL.toLowerCase().trim() && isConfiguredSecret(ENV.ADMIN_PASSWORD)) ||
        (ENV.ORGANIZER_EMAIL && cleanEmail === ENV.ORGANIZER_EMAIL.toLowerCase().trim() && isConfiguredSecret(ENV.ORGANIZER_PASSWORD))
      ) {
        const role = (ENV.ADMIN_EMAIL && cleanEmail === ENV.ADMIN_EMAIL.toLowerCase().trim()) ? 'SUPER_ADMIN' : 'ORGANIZER';
        const envPassword = role === 'SUPER_ADMIN' ? ENV.ADMIN_PASSWORD : ENV.ORGANIZER_PASSWORD;
        user = await upsertEnvUser({ email: cleanEmail, password: envPassword, role });
      } else {
        // Return standard response to prevent user discovery
        return { sent: true };
      }
    }

    if (user.status === 'SUSPENDED') {
      const error = new Error('Account suspended. Please contact platform support.');
      error.statusCode = 403;
      throw error;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires,
      },
    });

    await EmailService.sendPasswordResetEmail({
      user,
      token: resetToken,
    });

    return { sent: true };
  }

  /**
   * Reset Password with valid token
   */
  static async resetPasswordWithToken(token, newPassword) {
    if (!token) {
      const error = new Error('Reset token is required');
      error.statusCode = 400;
      throw error;
    }

    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      const error = new Error('Invalid or expired password reset token');
      error.statusCode = 400;
      throw error;
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });

    EmailService.sendPasswordChangedEmail(user).catch(() => {});

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET',
        entityType: 'User',
        entityId: user.id,
      },
    }).catch(() => {});

    return { success: true };
  }

  /**
   * Refresh JWT Token
   */
  static async refreshAccessToken(token) {
    if (!token) {
      const error = new Error('Refresh token is required');
      error.statusCode = 400;
      throw error;
    }

    const decoded = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user || user.status === 'SUSPENDED') {
      const error = new Error('Invalid or expired refresh token session');
      error.statusCode = 401;
      throw error;
    }

    const newAccessToken = signToken({ id: user.id, email: user.email, role: user.role });
    return { token: newAccessToken };
  }
}

export default AuthService;
