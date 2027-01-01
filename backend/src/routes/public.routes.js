import express from 'express';
import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { syncDefaultTemplates } from '../config/defaultTemplates.js';
import {
  submitContactMessage,
  getPlatformContact,
  updatePlatformContact
} from '../controllers/contact.controller.js';
import { authenticate, requireSuperAdmin } from '../middlewares/auth.middleware.js';
import { subscribeNewsletter, unsubscribeNewsletter } from '../controllers/subscriber.controller.js';
import { publicApplyExhibitor, getPublicExhibitors } from '../controllers/exhibitor.controller.js';
import {
  initiatePayment,
  verifyPaymentCallback,
  getPublicTicketTiers,
} from '../controllers/payment.controller.js';
import {
  recoveryRequestLimiter,
  recoveryVerifyLimiter,
  requestTicketRecovery,
  verifyTicketRecovery,
} from '../controllers/ticketRecovery.controller.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  return ApiResponse.success(res, 'Conference Platform API is running smoothly', {
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Public platform starter templates (single source of truth for homepage & admin)
router.get('/templates', async (req, res, next) => {
  try {
    await syncDefaultTemplates(prisma);
    const activeOnly = req.query.activeOnly === 'true';
    const templates = await prisma.template.findMany({
      where: {
        isArchived: false,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return ApiResponse.success(res, 'Platform templates retrieved', templates);
  } catch (error) {
    next(error);
  }
});

// Public tenant site resolver endpoint
router.get('/sites/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cleanSlug = slug.toLowerCase().trim();

    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      include: {
        event: true,
        themeConfig: true,
        speakers: { orderBy: { order: 'asc' } },
        sessions: { orderBy: { startAt: 'asc' } },
        sponsors: { orderBy: { order: 'asc' } },
        exhibitors: { where: { status: 'APPROVED' }, orderBy: [{ order: 'asc' }, { companyName: 'asc' }] },
        announcements: { orderBy: { publishedAt: 'desc' } },
        ticketTiers: { where: { isActive: true }, orderBy: { order: 'asc' } }
      }
    });

    // If not found, try fallback to primary demo site
    if (!tenant) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: 'tech-innovators-2026' },
        include: {
          event: true,
          themeConfig: true,
          speakers: { orderBy: { order: 'asc' } },
          sessions: { orderBy: { startAt: 'asc' } },
          sponsors: { orderBy: { order: 'asc' } },
          exhibitors: { where: { status: 'APPROVED' }, orderBy: [{ order: 'asc' }, { companyName: 'asc' }] },
          announcements: { orderBy: { publishedAt: 'desc' } }
        }
      });
    }

    if (!tenant) {
      return ApiResponse.error(res, `Event website '/sites/${cleanSlug}' was not found.`, 404);
    }

    return ApiResponse.success(res, 'Website data loaded', tenant);
  } catch (error) {
    next(error);
  }
});

// Public registration endpoint
router.post('/sites/:slug/register', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { attendeeName, attendeeEmail, attendeePhone, attendeeOrg, ticketType = 'STANDARD' } = req.body;

    if (!attendeeName || !attendeeEmail) {
      return ApiResponse.error(res, 'Name and email are required for registration', 400);
    }

    const cleanSlug = slug.toLowerCase().trim();
    const cleanEmail = attendeeEmail.toLowerCase().trim();

    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      include: { event: true }
    });

    if (!tenant) {
      return ApiResponse.error(res, `Event website '/sites/${cleanSlug}' was not found.`, 404);
    }

    if (!tenant.isPublished || tenant.status !== 'PUBLISHED') {
      return ApiResponse.error(
        res,
        'Registration is currently unavailable. Please check back when the organizer officially publishes this conference website.',
        403
      );
    }

    // Ensure event record exists
    let eventId = tenant.event?.id;
    if (!eventId) {
      const newEvent = await prisma.event.create({
        data: {
          tenantId: tenant.id,
          title: tenant.name,
          startAt: new Date(Date.now() + 14 * 86400000),
          endAt: new Date(Date.now() + 15 * 86400000),
          type: tenant.eventType || 'CONFERENCE'
        }
      });
      eventId = newEvent.id;
    }

    // Check if attendee is already registered
    const existingRegistration = await prisma.registration.findFirst({
      where: {
        tenantId: tenant.id,
        attendeeEmail: cleanEmail
      }
    });

    if (existingRegistration) {
      return ApiResponse.success(res, 'You are already registered! Here is your confirmed pass.', existingRegistration);
    }

    const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    const registration = await prisma.registration.create({
      data: {
        tenantId: tenant.id,
        eventId,
        attendeeName: attendeeName.trim(),
        attendeeEmail: cleanEmail,
        attendeePhone: attendeePhone?.trim() || null,
        attendeeOrg: attendeeOrg?.trim() || null,
        ticketType: ticketType || 'STANDARD',
        ticketCode,
        status: 'CONFIRMED'
      }
    });

    return ApiResponse.created(res, 'Registration confirmed successfully!', registration);
  } catch (error) {
    next(error);
  }
});

// Public contact form inquiry endpoint
router.post('/sites/:slug/contact', submitContactMessage);

// Official platform contact information endpoints
router.get('/platform-contact', getPlatformContact);
router.put('/platform-contact', authenticate, requireSuperAdmin, updatePlatformContact);

// Public newsletter subscription & unsubscribe endpoints
router.post('/sites/:slug/newsletter', subscribeNewsletter);
router.post('/sites/:slug/unsubscribe', unsubscribeNewsletter);
router.post('/sites/:slug/newsletter/unsubscribe', unsubscribeNewsletter);

// Public exhibitors directory & application endpoints
router.get('/sites/:slug/exhibitors', getPublicExhibitors);
router.post('/sites/:slug/exhibitors/apply', publicApplyExhibitor);
router.post('/sites/:slug/exhibitors', publicApplyExhibitor);

// Public ticket tiers (displayed on registration form)
router.get('/sites/:slug/ticket-tiers', getPublicTicketTiers);

// Public payment endpoints (initiate + verify after redirect)
router.post('/sites/:slug/pay/initiate', initiatePayment);
router.post('/sites/:slug/pay/verify', verifyPaymentCallback);

// Public ticket recovery endpoints (rate-limited + OTP verified, supports tenant-scoped and fallback routes)
router.post('/sites/:slug/tickets/request-recovery', recoveryRequestLimiter, requestTicketRecovery);
router.post('/sites/:slug/tickets/verify-recovery', recoveryVerifyLimiter, verifyTicketRecovery);
router.post('/tickets/request-recovery', recoveryRequestLimiter, requestTicketRecovery);
router.post('/tickets/verify-recovery', recoveryVerifyLimiter, verifyTicketRecovery);

export default router;
