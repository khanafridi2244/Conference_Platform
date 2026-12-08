import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { prisma } from '../config/prisma.js';
import { isSmtpConfigured } from '../config/email.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { EmailService } from '../services/email.service.js';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFY_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// In-memory store keyed by normalized email: { otpHash, expiresAt, attempts }
const recoveryOtpStore = new Map();

const hashOtp = (scopeKey, email, code) =>
  crypto.createHash('sha256').update(`${scopeKey}:${email}:${code}`).digest('hex');

const cleanupExpiredOtps = () => {
  const now = Date.now();
  for (const [key, entry] of recoveryOtpStore.entries()) {
    if (entry.expiresAt <= now) {
      recoveryOtpStore.delete(key);
    }
  }
};

export const recoveryRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many ticket recovery requests. Please wait 15 minutes and try again.',
  },
});

export const recoveryVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many verification attempts. Please wait 15 minutes and try again.',
  },
});

/**
 * POST /api/public/sites/:slug/tickets/request-recovery (or /api/public/tickets/request-recovery)
 * Sends a 6-digit verification code if registrations exist for the email (scoped to tenant when slug is provided).
 * Always returns a generic response to prevent email enumeration.
 */
export const requestTicketRecovery = async (req, res, next) => {
  try {
    const rawEmail = req.body?.email;
    if (!rawEmail || typeof rawEmail !== 'string' || !EMAIL_REGEX.test(rawEmail.trim())) {
      return ApiResponse.error(res, 'Please enter a valid email address.', 400);
    }

    const rawSlug = req.params?.slug || req.body?.slug;
    const cleanSlug = typeof rawSlug === 'string' && rawSlug.trim() ? rawSlug.toLowerCase().trim() : null;
    const cleanEmail = rawEmail.toLowerCase().trim();
    cleanupExpiredOtps();

    let tenant = null;
    if (cleanSlug) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: cleanSlug },
        select: { id: true, name: true, slug: true },
      });
    }

    // If a specific site slug was requested but does not exist, still return generic success
    if (cleanSlug && !tenant) {
      return ApiResponse.success(
        res,
        'If tickets are associated with this email address, a 6-digit verification code has been sent.'
      );
    }

    const where = {
      attendeeEmail: {
        equals: cleanEmail,
        mode: 'insensitive',
      },
      ...(tenant ? { tenantId: tenant.id } : {}),
    };

    const registrations = await prisma.registration.findMany({
      where,
      select: { id: true, attendeeName: true },
    });

    if (!isSmtpConfigured()) {
      return ApiResponse.error(
        res,
        'Email verification service is not configured. Please configure SMTP_USER and SMTP_PASS on the server.',
        503
      );
    }

    const scopeKey = tenant ? tenant.id : 'global';
    const storeKey = `${scopeKey}:${cleanEmail}`;

    const existingEntry = recoveryOtpStore.get(storeKey);
    if (existingEntry && existingEntry.lastSentAt && Date.now() - existingEntry.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - existingEntry.lastSentAt)) / 1000);
      return ApiResponse.error(
        res,
        `Please wait ${waitSec} seconds before requesting another verification code.`,
        429
      );
    }

    if (registrations.length > 0) {
      const code = String(crypto.randomInt(100000, 1000000));
      const now = Date.now();
      recoveryOtpStore.set(storeKey, {
        otpHash: hashOtp(scopeKey, cleanEmail, code),
        expiresAt: now + OTP_TTL_MS,
        lastSentAt: now,
        attempts: 0,
      });

      try {
        const mailInfo = await EmailService.sendTicketRecoveryCodeEmail({
          email: cleanEmail,
          name: registrations[0].attendeeName,
          code,
          ticketCount: registrations.length,
          conferenceName: tenant?.name,
        });

        if (mailInfo?.simulated) {
          recoveryOtpStore.delete(storeKey);
          return ApiResponse.error(
            res,
            'Email delivery service is not configured on the server.',
            503
          );
        }
      } catch (mailError) {
        recoveryOtpStore.delete(storeKey);
        console.error('[Ticket Recovery Email Error]:', mailError?.message || mailError);
        return ApiResponse.error(
          res,
          'Unable to send verification email right now. Please check email settings or try again shortly.',
          502
        );
      }
    }

    return ApiResponse.success(
      res,
      'If tickets are associated with this email address, a 6-digit verification code has been sent.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/public/sites/:slug/tickets/verify-recovery (or /api/public/tickets/verify-recovery)
 * Verifies the 6-digit OTP and returns tickets registered under that email (strictly scoped to tenant when slug is provided).
 */
export const verifyTicketRecovery = async (req, res, next) => {
  try {
    const rawEmail = req.body?.email;
    const rawCode = req.body?.code;

    if (!rawEmail || typeof rawEmail !== 'string' || !EMAIL_REGEX.test(rawEmail.trim())) {
      return ApiResponse.error(res, 'Please enter a valid email address.', 400);
    }
    if (!rawCode || !/^\d{6}$/.test(String(rawCode).trim())) {
      return ApiResponse.error(res, 'Please enter the 6-digit verification code.', 400);
    }

    const rawSlug = req.params?.slug || req.body?.slug;
    const cleanSlug = typeof rawSlug === 'string' && rawSlug.trim() ? rawSlug.toLowerCase().trim() : null;
    const cleanEmail = rawEmail.toLowerCase().trim();
    const cleanCode = String(rawCode).trim();
    cleanupExpiredOtps();

    let tenant = null;
    if (cleanSlug) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: cleanSlug },
        select: { id: true, name: true, slug: true },
      });
      if (!tenant) {
        return ApiResponse.error(
          res,
          'Invalid or expired verification code. Please request a new code.',
          400
        );
      }
    }

    const scopeKey = tenant ? tenant.id : 'global';
    const storeKey = `${scopeKey}:${cleanEmail}`;

    const entry = recoveryOtpStore.get(storeKey);
    if (!entry || entry.expiresAt <= Date.now()) {
      recoveryOtpStore.delete(storeKey);
      return ApiResponse.error(
        res,
        'Invalid or expired verification code. Please request a new code.',
        400
      );
    }

    if (entry.attempts >= MAX_VERIFY_ATTEMPTS) {
      recoveryOtpStore.delete(storeKey);
      return ApiResponse.error(
        res,
        'Too many incorrect attempts. Please request a new verification code.',
        429
      );
    }

    const incomingHash = hashOtp(scopeKey, cleanEmail, cleanCode);
    const isMatch = crypto.timingSafeEqual(
      Buffer.from(entry.otpHash, 'hex'),
      Buffer.from(incomingHash, 'hex')
    );

    if (!isMatch) {
      entry.attempts += 1;
      return ApiResponse.error(
        res,
        'Invalid or expired verification code. Please check the code and try again.',
        400
      );
    }

    // Single-use OTP: invalidate immediately on success
    recoveryOtpStore.delete(storeKey);

    const tickets = await prisma.registration.findMany({
      where: {
        attendeeEmail: {
          equals: cleanEmail,
          mode: 'insensitive',
        },
        ...(tenant ? { tenantId: tenant.id } : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        ticketCode: true,
        ticketType: true,
        status: true,
        attendeeName: true,
        attendeeEmail: true,
        attendeeOrg: true,
        checkedIn: true,
        checkedInAt: true,
        amountPaid: true,
        createdAt: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            eventType: true,
            themeConfig: {
              select: {
                logoUrl: true,
                primaryColor: true,
                secondaryColor: true,
                templateKey: true,
              },
            },
          },
        },
        event: {
          select: {
            id: true,
            title: true,
            startAt: true,
            endAt: true,
            venueName: true,
            venueAddress: true,
            venueCity: true,
            venueCountry: true,
            isOnline: true,
          },
        },
      },
    });

    return ApiResponse.success(res, 'Tickets retrieved successfully.', {
      tickets,
      count: tickets.length,
    });
  } catch (error) {
    next(error);
  }
};
