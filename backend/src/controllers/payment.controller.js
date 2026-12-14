// =============================================================================
// Payment Controller — Paystack + Free Ticket Registration
// Routes:
//   POST /api/sites/:slug/pay/initiate       — public: start payment or free reg
//   POST /api/sites/:slug/pay/verify         — public: verify after redirect
//   POST /api/payments/webhook/paystack      — public: Paystack server webhook
//   GET  /api/tenants/:tenantId/payments     — organizer: list payments
//   GET  /api/tenants/:tenantId/payments/stats — organizer: revenue stats
//   GET  /api/tenants/:tenantId/payments/:paymentId — organizer: single payment
//   GET  /api/admin/payments                 — super admin: all payments
//   GET  /api/admin/payments/stats           — super admin: platform revenue
// =============================================================================

import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import {
  initializePayment,
  verifyPayment,
  generatePaystackRef,
  verifyWebhookSignature,
  mapPaystackStatus,
} from '../services/payment.service.js';
import { sendEmail } from '../config/email.js';

// ─── Helper: generate a ticket code ─────────────────────────────────────────
function generateTicketCode() {
  return `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
}

// ─── Helper: resolve tenant by slug ─────────────────────────────────────────
async function resolveTenant(slug) {
  let tenant = await prisma.tenant.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: { event: true },
  });
  if (!tenant) {
    tenant = await prisma.tenant.findUnique({
      where: { slug: 'tech-innovators-2026' },
      include: { event: true },
    });
  }
  return tenant;
}

// ─── Helper: ensure event exists ─────────────────────────────────────────────
async function ensureEvent(tenant) {
  if (tenant.event?.id) return tenant.event.id;
  const ev = await prisma.event.create({
    data: {
      tenantId: tenant.id,
      title: tenant.name,
      startAt: new Date(Date.now() + 14 * 86400000),
      endAt: new Date(Date.now() + 15 * 86400000),
      type: tenant.eventType || 'CONFERENCE',
    },
  });
  return ev.id;
}

// ─── Helper: send registration confirmation email ────────────────────────────
async function sendConfirmationEmail(registration, tenant) {
  try {
    await sendEmail({
      to: registration.attendeeEmail,
      subject: `Your ticket for ${tenant.name} — ${registration.ticketCode}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#1e293b">Registration Confirmed! 🎉</h2>
          <p>Hi <strong>${registration.attendeeName}</strong>,</p>
          <p>You're registered for <strong>${tenant.name}</strong>.</p>
          <div style="background:#f1f5f9;border-radius:8px;padding:20px;margin:20px 0">
            <p style="margin:4px 0"><strong>Ticket Code:</strong> ${registration.ticketCode}</p>
            <p style="margin:4px 0"><strong>Ticket Type:</strong> ${registration.ticketType}</p>
            ${registration.amountPaid > 0 ? `<p style="margin:4px 0"><strong>Amount Paid:</strong> ${registration.currency} ${Number(registration.amountPaid).toLocaleString()}</p>` : '<p style="margin:4px 0"><strong>Ticket:</strong> Free</p>'}
          </div>
          <p>Please save your ticket code — you'll need it at the event.</p>
          <p style="color:#64748b;font-size:0.875rem">This is an automated email from Confera.</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('[Email] Failed to send confirmation:', err.message);
  }
}

// =============================================================================
// PUBLIC — Initiate Payment or Free Registration
// POST /api/sites/:slug/pay/initiate
// Body: { attendeeName, attendeeEmail, attendeePhone?, attendeeOrg?,
//         ticketTierId?, ticketType?, quantity? }
// =============================================================================
export const initiatePayment = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const {
      attendeeName,
      attendeeEmail,
      attendeePhone,
      attendeeOrg,
      ticketTierId,
      ticketType = 'STANDARD',
      quantity = 1,
    } = req.body;

    if (!attendeeName || !attendeeEmail) {
      return ApiResponse.error(res, 'Name and email are required', 400);
    }

    const tenant = await resolveTenant(slug);
    if (!tenant) return ApiResponse.error(res, 'Event website not found', 404);

    if (!tenant.isPublished || tenant.status !== 'PUBLISHED') {
      return ApiResponse.error(
        res,
        'Registration is currently unavailable. Please check back when the organizer officially publishes this conference website.',
        403
      );
    }

    const eventId = await ensureEvent(tenant);
    const cleanEmail = attendeeEmail.toLowerCase().trim();

    // ── Load ticket tier if provided ──────────────────────────────────────────
    let tier = null;
    let unitPrice = 0;
    let isFree = true;
    let resolvedTicketType = ticketType;

    if (ticketTierId) {
      tier = await prisma.ticketTier.findFirst({
        where: { id: ticketTierId, tenantId: tenant.id, isActive: true },
      });
      if (!tier) return ApiResponse.error(res, 'Ticket tier not found or not available', 404);

      // Check capacity
      if (tier.capacity !== null && tier.sold + quantity > tier.capacity) {
        return ApiResponse.error(res, 'Not enough tickets available for this tier', 400);
      }

      unitPrice = Number(tier.price);
      isFree = tier.isFree || unitPrice === 0;
      resolvedTicketType = tier.name.toUpperCase().replace(/\s+/g, '_');
    }

    const totalAmount = unitPrice * quantity;

    // ── FREE TICKET PATH ──────────────────────────────────────────────────────
    if (isFree || totalAmount === 0) {
      // Prevent duplicate free registration
      const existing = await prisma.registration.findFirst({
        where: { tenantId: tenant.id, attendeeEmail: cleanEmail },
      });
      if (existing) {
        return ApiResponse.success(res, 'Already registered! Here is your confirmed pass.', {
          type: 'free',
          registration: existing,
        });
      }

      const registration = await prisma.registration.create({
        data: {
          tenantId: tenant.id,
          eventId,
          attendeeName: attendeeName.trim(),
          attendeeEmail: cleanEmail,
          attendeePhone: attendeePhone?.trim() || null,
          attendeeOrg: attendeeOrg?.trim() || null,
          ticketType: resolvedTicketType,
          ticketCode: generateTicketCode(),
          status: 'CONFIRMED',
          amountPaid: 0,
          currency: tier?.currency || 'NGN',
        },
      });

      // Update tier sold count
      if (tier) {
        await prisma.ticketTier.update({
          where: { id: tier.id },
          data: { sold: { increment: quantity } },
        });
      }

      await sendConfirmationEmail(registration, tenant);

      return ApiResponse.created(res, 'Free registration confirmed!', {
        type: 'free',
        registration,
      });
    }

    // ── PAID TICKET PATH ──────────────────────────────────────────────────────
    // Prevent duplicate paid registration (only block confirmed ones)
    const existingConfirmed = await prisma.registration.findFirst({
      where: { tenantId: tenant.id, attendeeEmail: cleanEmail, status: 'CONFIRMED' },
    });
    if (existingConfirmed) {
      return ApiResponse.success(res, 'You are already registered for this event.', {
        type: 'already_registered',
        registration: existingConfirmed,
      });
    }

    const gatewayRef = generatePaystackRef('EVT');
    const callbackUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/verify?reference=${gatewayRef}&slug=${slug}`;

    // Create PENDING payment record first (never trust client-side confirmation)
    const payment = await prisma.payment.create({
      data: {
        tenantId: tenant.id,
        eventId,
        ticketTierId: tier?.id || null,
        attendeeName: attendeeName.trim(),
        attendeeEmail: cleanEmail,
        attendeePhone: attendeePhone?.trim() || null,
        attendeeOrg: attendeeOrg?.trim() || null,
        ticketType: resolvedTicketType,
        quantity: Number(quantity),
        unitPrice,
        totalAmount,
        currency: tier?.currency || 'NGN',
        gateway: 'PAYSTACK',
        gatewayRef,
        status: 'PENDING',
        metadata: JSON.stringify({ slug, ticketTierId: tier?.id }),
      },
    });

    // Initialize Paystack transaction
    const paystackData = await initializePayment({
      email: cleanEmail,
      amountNaira: totalAmount,
      reference: gatewayRef,
      metadata: {
        paymentId: payment.id,
        tenantId: tenant.id,
        attendeeName: attendeeName.trim(),
        ticketType: resolvedTicketType,
      },
      callbackUrl,
    });

    // Store the authorization URL
    await prisma.payment.update({
      where: { id: payment.id },
      data: { authorizationUrl: paystackData.authorization_url },
    });

    return ApiResponse.created(res, 'Payment initialized. Redirect attendee to Paystack.', {
      type: 'paid',
      paymentId: payment.id,
      gatewayRef,
      authorizationUrl: paystackData.authorization_url,
      accessCode: paystackData.access_code,
      amount: totalAmount,
      currency: tier?.currency || 'NGN',
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// PUBLIC — Verify Payment After Redirect
// POST /api/sites/:slug/pay/verify
// Body: { reference }
// Called by frontend after user returns from Paystack hosted page.
// IMPORTANT: We ALWAYS verify server-side. Never trust frontend payment status.
// =============================================================================
export const verifyPaymentCallback = async (req, res, next) => {
  try {
    const { reference } = req.body;
    if (!reference) return ApiResponse.error(res, 'Payment reference is required', 400);

    // Find our pending payment record
    const payment = await prisma.payment.findUnique({
      where: { gatewayRef: reference },
      include: { tenant: true },
    });

    if (!payment) return ApiResponse.error(res, 'Payment record not found', 404);

    // If already processed, return existing result
    if (payment.status === 'SUCCESS') {
      const reg = await prisma.registration.findFirst({ where: { paymentId: payment.id } });
      return ApiResponse.success(res, 'Payment already verified and confirmed.', {
        status: 'SUCCESS',
        payment,
        registration: reg,
      });
    }

    // Verify with Paystack server-side
    let txData;
    try {
      txData = await verifyPayment(reference);
    } catch (err) {
      return ApiResponse.error(res, `Paystack verification failed: ${err.message}`, 502);
    }

    const internalStatus = mapPaystackStatus(txData.status);
    const paidAt = txData.paid_at ? new Date(txData.paid_at) : null;

    // Update payment record
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: internalStatus,
        gatewayTxId: String(txData.id),
        paidAt,
        metadata: JSON.stringify(txData),
        failureReason: internalStatus === 'FAILED' ? (txData.gateway_response || 'Failed') : null,
      },
    });

    // Log transaction
    await prisma.paymentTransaction.create({
      data: {
        paymentId: payment.id,
        tenantId: payment.tenantId,
        event: 'charge.verify',
        gatewayRef: reference,
        status: internalStatus,
        rawPayload: JSON.stringify(txData),
      },
    });

    // If SUCCESS → create confirmed registration + issue ticket
    if (internalStatus === 'SUCCESS') {
      const existing = await prisma.registration.findFirst({
        where: { tenantId: payment.tenantId, attendeeEmail: payment.attendeeEmail, status: 'CONFIRMED' },
      });

      let registration = existing;
      if (!registration) {
        registration = await prisma.registration.create({
          data: {
            tenantId: payment.tenantId,
            eventId: payment.eventId,
            attendeeName: payment.attendeeName,
            attendeeEmail: payment.attendeeEmail,
            attendeePhone: payment.attendeePhone,
            attendeeOrg: payment.attendeeOrg,
            ticketType: payment.ticketType,
            ticketCode: generateTicketCode(),
            status: 'CONFIRMED',
            paymentId: payment.id,
            amountPaid: payment.totalAmount,
            currency: payment.currency,
          },
        });

        // Update tier sold count
        if (payment.ticketTierId) {
          await prisma.ticketTier.update({
            where: { id: payment.ticketTierId },
            data: { sold: { increment: payment.quantity } },
          }).catch(() => {});
        }
      }

      // Link payment → registration
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'SUCCESS' },
      });

      await sendConfirmationEmail(registration, payment.tenant);

      return ApiResponse.success(res, 'Payment verified and registration confirmed!', {
        status: 'SUCCESS',
        payment,
        registration,
      });
    }

    return ApiResponse.success(res, `Payment ${internalStatus.toLowerCase()}.`, {
      status: internalStatus,
      payment,
      registration: null,
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// PUBLIC — Paystack Webhook Handler
// POST /api/payments/webhook/paystack
// Paystack POSTs to this endpoint directly for every payment event.
// Signature must be verified — NEVER skip this check.
// =============================================================================
export const handlePaystackWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-paystack-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body); // rawBody set in app.js

    if (!verifyWebhookSignature(rawBody, signature)) {
      return ApiResponse.error(res, 'Invalid webhook signature', 401);
    }

    const { event, data } = req.body;
    const reference = data?.reference;

    // Always respond 200 immediately so Paystack doesn't retry
    res.status(200).json({ received: true });

    if (!reference) return;

    const payment = await prisma.payment.findUnique({ where: { gatewayRef: reference } });
    if (!payment) return;

    // Determine status
    let internalStatus = 'PENDING';
    if (event === 'charge.success') internalStatus = 'SUCCESS';
    else if (event === 'charge.failed') internalStatus = 'FAILED';
    else if (event === 'refund.processed') internalStatus = 'REFUNDED';

    // Log raw webhook
    await prisma.paymentTransaction.create({
      data: {
        paymentId: payment.id,
        tenantId: payment.tenantId,
        event,
        gatewayRef: reference,
        status: internalStatus,
        rawPayload: JSON.stringify(data),
      },
    });

    if (internalStatus === 'SUCCESS' && payment.status !== 'SUCCESS') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'SUCCESS', gatewayTxId: String(data.id), paidAt: new Date() },
      });

      // Create registration if not yet done (webhook may arrive before redirect verify)
      const existing = await prisma.registration.findFirst({
        where: { paymentId: payment.id },
      });

      if (!existing) {
        const registration = await prisma.registration.create({
          data: {
            tenantId: payment.tenantId,
            eventId: payment.eventId,
            attendeeName: payment.attendeeName,
            attendeeEmail: payment.attendeeEmail,
            attendeePhone: payment.attendeePhone,
            attendeeOrg: payment.attendeeOrg,
            ticketType: payment.ticketType,
            ticketCode: generateTicketCode(),
            status: 'CONFIRMED',
            paymentId: payment.id,
            amountPaid: payment.totalAmount,
            currency: payment.currency,
          },
        });

        if (payment.ticketTierId) {
          await prisma.ticketTier.update({
            where: { id: payment.ticketTierId },
            data: { sold: { increment: payment.quantity } },
          }).catch(() => {});
        }

        const tenant = await prisma.tenant.findUnique({ where: { id: payment.tenantId } });
        if (tenant) await sendConfirmationEmail(registration, tenant);
      }
    } else if (['FAILED', 'CANCELLED', 'REFUNDED'].includes(internalStatus)) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: internalStatus, failureReason: data.gateway_response || event },
      });
    }
  } catch (error) {
    console.error('[Webhook] Error:', error.message);
    // Don't call next(error) — always return 200 to Paystack
    if (!res.headersSent) res.status(200).json({ received: true });
  }
};

// =============================================================================
// ORGANIZER — List payments for a tenant
// GET /api/tenants/:tenantId/payments
// =============================================================================
export const getTenantPayments = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { status, dateFrom, dateTo, search, page = 1, limit = 20 } = req.query;

    const where = { tenantId };
    if (status) where.status = status;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { attendeeName: { contains: search, mode: 'insensitive' } },
        { attendeeEmail: { contains: search, mode: 'insensitive' } },
        { gatewayRef: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
        include: { ticketTier: { select: { name: true, price: true } } },
      }),
      prisma.payment.count({ where }),
    ]);

    return ApiResponse.success(res, 'Payments retrieved', {
      payments,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// ORGANIZER — Revenue stats for a tenant
// GET /api/tenants/:tenantId/payments/stats
// =============================================================================
export const getTenantPaymentStats = async (req, res, next) => {
  try {
    const { tenantId } = req.params;

    const [allPayments, ticketTiers] = await Promise.all([
      prisma.payment.findMany({ where: { tenantId } }),
      prisma.ticketTier.findMany({ where: { tenantId } }),
    ]);

    const successful = allPayments.filter((p) => p.status === 'SUCCESS');
    const pending = allPayments.filter((p) => p.status === 'PENDING');
    const failed = allPayments.filter((p) => p.status === 'FAILED');
    const refunded = allPayments.filter((p) => p.status === 'REFUNDED');

    const totalRevenue = successful.reduce((sum, p) => sum + Number(p.totalAmount), 0);
    const pendingRevenue = pending.reduce((sum, p) => sum + Number(p.totalAmount), 0);

    // Revenue by day (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const recentRevenue = successful
      .filter((p) => new Date(p.paidAt || p.createdAt) >= thirtyDaysAgo)
      .reduce((acc, p) => {
        const day = new Date(p.paidAt || p.createdAt).toISOString().slice(0, 10);
        acc[day] = (acc[day] || 0) + Number(p.totalAmount);
        return acc;
      }, {});

    return ApiResponse.success(res, 'Payment stats retrieved', {
      totalRevenue,
      pendingRevenue,
      totalTransactions: allPayments.length,
      successfulCount: successful.length,
      pendingCount: pending.length,
      failedCount: failed.length,
      refundedCount: refunded.length,
      ticketTiers: ticketTiers.map((t) => ({
        id: t.id,
        name: t.name,
        price: t.price,
        sold: t.sold,
        capacity: t.capacity,
        revenue: successful
          .filter((p) => p.ticketTierId === t.id)
          .reduce((s, p) => s + Number(p.totalAmount), 0),
      })),
      revenueByDay: Object.entries(recentRevenue)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, amount]) => ({ date, amount })),
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// ORGANIZER — Single payment detail
// GET /api/tenants/:tenantId/payments/:paymentId
// =============================================================================
export const getTenantPaymentById = async (req, res, next) => {
  try {
    const { tenantId, paymentId } = req.params;
    const payment = await prisma.payment.findFirst({
      where: { id: paymentId, tenantId },
      include: {
        ticketTier: true,
        transactions: { orderBy: { processedAt: 'desc' } },
      },
    });
    if (!payment) return ApiResponse.error(res, 'Payment not found', 404);

    const registration = await prisma.registration.findFirst({ where: { paymentId: payment.id } });

    return ApiResponse.success(res, 'Payment detail retrieved', { payment, registration });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// ORGANIZER — Ticket Tier CRUD
// =============================================================================
export const getTicketTiers = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const tiers = await prisma.ticketTier.findMany({
      where: { tenantId },
      orderBy: { order: 'asc' },
    });
    return ApiResponse.success(res, 'Ticket tiers retrieved', tiers);
  } catch (error) {
    next(error);
  }
};

export const createTicketTier = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { name, description, price = 0, currency = 'NGN', capacity, salesStart, salesEnd, order = 0 } = req.body;

    if (!name) return ApiResponse.error(res, 'Ticket tier name is required', 400);

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, include: { event: true } });
    if (!tenant) return ApiResponse.error(res, 'Tenant not found', 404);

    let eventId = tenant.event?.id;
    if (!eventId) {
      const ev = await prisma.event.create({
        data: {
          tenantId,
          title: tenant.name,
          startAt: new Date(Date.now() + 14 * 86400000),
          endAt: new Date(Date.now() + 15 * 86400000),
        },
      });
      eventId = ev.id;
    }

    const tier = await prisma.ticketTier.create({
      data: {
        tenantId,
        eventId,
        name: name.trim(),
        description: description?.trim() || null,
        price: Number(price),
        currency: currency.toUpperCase(),
        isFree: Number(price) === 0,
        capacity: capacity ? Number(capacity) : null,
        salesStart: salesStart ? new Date(salesStart) : null,
        salesEnd: salesEnd ? new Date(salesEnd) : null,
        order: Number(order),
      },
    });

    return ApiResponse.created(res, 'Ticket tier created', tier);
  } catch (error) {
    next(error);
  }
};

export const updateTicketTier = async (req, res, next) => {
  try {
    const { tenantId, tierId } = req.params;
    const { name, description, price, currency, capacity, isActive, salesStart, salesEnd, order } = req.body;

    const existing = await prisma.ticketTier.findFirst({ where: { id: tierId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Ticket tier not found', 404);

    const updated = await prisma.ticketTier.update({
      where: { id: tierId },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: Number(price), isFree: Number(price) === 0 }),
        ...(currency !== undefined && { currency: currency.toUpperCase() }),
        ...(capacity !== undefined && { capacity: capacity ? Number(capacity) : null }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(salesStart !== undefined && { salesStart: salesStart ? new Date(salesStart) : null }),
        ...(salesEnd !== undefined && { salesEnd: salesEnd ? new Date(salesEnd) : null }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });

    return ApiResponse.success(res, 'Ticket tier updated', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTicketTier = async (req, res, next) => {
  try {
    const { tenantId, tierId } = req.params;
    const existing = await prisma.ticketTier.findFirst({ where: { id: tierId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Ticket tier not found', 404);

    await prisma.ticketTier.delete({ where: { id: tierId } });
    return ApiResponse.success(res, 'Ticket tier deleted');
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// PUBLIC — Get ticket tiers for a site (for display on registration form)
// GET /api/sites/:slug/ticket-tiers
// =============================================================================
export const getPublicTicketTiers = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const tenant = await resolveTenant(slug);
    if (!tenant) return ApiResponse.error(res, 'Event website not found', 404);

    if (!tenant.isPublished || tenant.status !== 'PUBLISHED') {
      return ApiResponse.error(
        res,
        'Registration is currently unavailable. Please check back when the organizer officially publishes this conference website.',
        403
      );
    }

    const tiers = await prisma.ticketTier.findMany({
      where: { tenantId: tenant.id, isActive: true },
      orderBy: { order: 'asc' },
      select: {
        id: true, name: true, description: true, price: true, currency: true,
        capacity: true, sold: true, isFree: true, salesStart: true, salesEnd: true,
      },
    });

    return ApiResponse.success(res, 'Ticket tiers retrieved', tiers);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// SUPER ADMIN — All platform payments
// GET /api/admin/payments
// =============================================================================
export const getAdminPayments = async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo, search, tenantId, page = 1, limit = 20 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (tenantId) where.tenantId = tenantId;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { attendeeName: { contains: search, mode: 'insensitive' } },
        { attendeeEmail: { contains: search, mode: 'insensitive' } },
        { gatewayRef: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
        include: {
          tenant: { select: { name: true, slug: true } },
          ticketTier: { select: { name: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return ApiResponse.success(res, 'Admin payments retrieved', {
      payments,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// SUPER ADMIN — Platform revenue stats
// GET /api/admin/payments/stats
// =============================================================================
export const getAdminPaymentStats = async (req, res, next) => {
  try {
    const all = await prisma.payment.findMany({
      include: { tenant: { select: { name: true, slug: true } } },
    });

    const successful = all.filter((p) => p.status === 'SUCCESS');
    const totalRevenue = successful.reduce((s, p) => s + Number(p.totalAmount), 0);

    // Revenue by tenant
    const byTenant = {};
    successful.forEach((p) => {
      const key = p.tenantId;
      if (!byTenant[key]) byTenant[key] = { name: p.tenant?.name, slug: p.tenant?.slug, revenue: 0, count: 0 };
      byTenant[key].revenue += Number(p.totalAmount);
      byTenant[key].count += 1;
    });

    return ApiResponse.success(res, 'Admin payment stats retrieved', {
      totalRevenue,
      totalTransactions: all.length,
      successfulCount: successful.length,
      pendingCount: all.filter((p) => p.status === 'PENDING').length,
      failedCount: all.filter((p) => p.status === 'FAILED').length,
      revenueByTenant: Object.values(byTenant).sort((a, b) => b.revenue - a.revenue),
    });
  } catch (error) {
    next(error);
  }
};
