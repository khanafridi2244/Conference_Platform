import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import EmailService from '../services/email.service.js';

/**
 * Public: Subscribe to event newsletter/updates
 * POST /api/sites/:slug/newsletter
 */
export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { email } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return ApiResponse.error(res, 'Please provide a valid email address to subscribe', 400);
    }

    const cleanSlug = slug.toLowerCase().trim();
    const cleanEmail = email.toLowerCase().trim();

    // Resolve tenant by slug
    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug }
    });

    if (!tenant) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: 'tech-innovators-2026' }
      });
    }

    if (!tenant) {
      return ApiResponse.error(res, `Website '/sites/${cleanSlug}' was not found`, 404);
    }

    // Check if subscriber record already exists for this tenant
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: cleanEmail
        }
      }
    });

    if (existing) {
      if (existing.status === 'SUBSCRIBED') {
        return ApiResponse.success(res, 'You are already subscribed to updates for this event!', existing);
      } else {
        // Resubscribe if previously unsubscribed
        const reactivated = await prisma.newsletterSubscriber.update({
          where: { id: existing.id },
          data: {
            status: 'SUBSCRIBED',
            subscribedAt: new Date(),
            unsubscribedAt: null
          }
        });
        return ApiResponse.success(res, 'Welcome back! Your newsletter subscription has been reactivated.', reactivated);
      }
    }

    // Create new subscriber
    const newSubscriber = await prisma.newsletterSubscriber.create({
      data: {
        tenantId: tenant.id,
        email: cleanEmail,
        status: 'SUBSCRIBED'
      }
    });

    // Send confirmation welcome email (async non-blocking)
    EmailService.sendNewsletterWelcomeEmail({
      subscriberEmail: cleanEmail,
      tenantName: tenant.name
    }).catch(err => console.warn('[Newsletter Email Warning]', err.message));

    return ApiResponse.created(res, 'Thank you! You are now subscribed to event updates and announcements.', newSubscriber);
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Unsubscribe from event newsletter
 * POST /api/sites/:slug/unsubscribe or POST /api/sites/:slug/newsletter/unsubscribe
 */
export const unsubscribeNewsletter = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return ApiResponse.error(res, 'Please provide the email address you wish to unsubscribe', 400);
    }

    const cleanSlug = slug.toLowerCase().trim();
    const cleanEmail = email.toLowerCase().trim();

    const tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug }
    });

    if (!tenant) {
      return ApiResponse.error(res, `Website '/sites/${cleanSlug}' was not found`, 404);
    }

    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: cleanEmail
        }
      }
    });

    if (!subscriber || subscriber.status === 'UNSUBSCRIBED') {
      return ApiResponse.success(res, 'This email is already unsubscribed or was not found in our list.');
    }

    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: {
        status: 'UNSUBSCRIBED',
        unsubscribedAt: new Date()
      }
    });

    return ApiResponse.success(res, 'You have been successfully unsubscribed from event updates.');
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Get all newsletter subscribers for a tenant
 * GET /api/tenants/:tenantId/subscribers
 */
export const getSubscribers = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { status, search } = req.query;

    const where = { tenantId };

    if (status && status !== 'ALL') {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.email = { contains: search, mode: 'insensitive' };
    }

    const subscribers = await prisma.newsletterSubscriber.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    const activeCount = await prisma.newsletterSubscriber.count({
      where: { tenantId, status: 'SUBSCRIBED' }
    });

    const unsubscribedCount = await prisma.newsletterSubscriber.count({
      where: { tenantId, status: 'UNSUBSCRIBED' }
    });

    return ApiResponse.success(res, 'Subscribers retrieved', {
      subscribers,
      total: subscribers.length,
      activeCount,
      unsubscribedCount
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Update subscriber status
 * PATCH /api/tenants/:tenantId/subscribers/:subscriberId/status
 */
export const updateSubscriberStatus = async (req, res, next) => {
  try {
    const { tenantId, subscriberId } = req.params;
    const { status } = req.body;

    const allowed = ['SUBSCRIBED', 'UNSUBSCRIBED'];
    if (!status || !allowed.includes(status.toUpperCase())) {
      return ApiResponse.error(res, `Status must be either 'SUBSCRIBED' or 'UNSUBSCRIBED'`, 400);
    }

    const subscriber = await prisma.newsletterSubscriber.findFirst({
      where: { id: subscriberId, tenantId }
    });

    if (!subscriber) {
      return ApiResponse.error(res, 'Subscriber record not found', 404);
    }

    const isSub = status.toUpperCase() === 'SUBSCRIBED';
    const updated = await prisma.newsletterSubscriber.update({
      where: { id: subscriberId },
      data: {
        status: status.toUpperCase(),
        ...(isSub ? { unsubscribedAt: null } : { unsubscribedAt: new Date() })
      }
    });

    return ApiResponse.success(res, 'Subscriber status updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Delete subscriber
 * DELETE /api/tenants/:tenantId/subscribers/:subscriberId
 */
export const deleteSubscriber = async (req, res, next) => {
  try {
    const { tenantId, subscriberId } = req.params;

    const subscriber = await prisma.newsletterSubscriber.findFirst({
      where: { id: subscriberId, tenantId }
    });

    if (!subscriber) {
      return ApiResponse.error(res, 'Subscriber record not found', 404);
    }

    await prisma.newsletterSubscriber.delete({
      where: { id: subscriberId }
    });

    return ApiResponse.success(res, 'Subscriber removed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Export subscribers CSV
 * GET /api/tenants/:tenantId/subscribers/export
 */
export const exportSubscribersCsv = async (req, res, next) => {
  try {
    const { tenantId } = req.params;

    const subscribers = await prisma.newsletterSubscriber.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' }
    });

    const headers = ['Email', 'Status', 'Subscribed At', 'Unsubscribed At'];
    const rows = subscribers.map(s => [
      `"${s.email}"`,
      `"${s.status}"`,
      `"${s.subscribedAt ? new Date(s.subscribedAt).toISOString() : ''}"`,
      `"${s.unsubscribedAt ? new Date(s.unsubscribedAt).toISOString() : ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="subscribers-${tenantId}-${Date.now()}.csv"`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
