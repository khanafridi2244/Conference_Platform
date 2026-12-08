import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import EmailService from '../services/email.service.js';

/**
 * Public: Submit a contact message inquiry for an event website
 * POST /api/sites/:slug/contact
 */
export const submitContactMessage = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { firstName, lastName, name, email, phone, subject, message } = req.body;

    const cleanFirstName = firstName ? String(firstName).trim() : (name ? String(name).trim() : '');
    const cleanLastName = lastName ? String(lastName).trim() : '';
    const cleanName = [cleanFirstName, cleanLastName].filter(Boolean).join(' ');

    // Validation (First Name, Phone Number, and Email Address are required; Last Name, Subject, Message are optional)
    if (!cleanFirstName || cleanFirstName.length < 2) {
      return ApiResponse.error(res, 'Please provide your first name (at least 2 characters)', 400);
    }

    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    const cleanPhone = phone ? String(phone).trim() : '';
    if (!cleanPhone || !phoneRegex.test(cleanPhone)) {
      return ApiResponse.error(res, 'Please provide a valid phone number', 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanEmail = email ? String(email).toLowerCase().trim() : '';
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return ApiResponse.error(res, 'Please provide a valid email address', 400);
    }

    const cleanSlug = slug.toLowerCase().trim();
    const cleanSubject = subject && String(subject).trim() ? String(subject).trim() : null;
    const cleanMessage = message ? String(message).trim() : '';

    // Resolve tenant by slug (with fallback demo site if applicable)
    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true } }
      }
    });

    if (!tenant) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: 'tech-innovators-2026' },
        include: {
          owner: { select: { id: true, name: true, email: true } },
          event: { select: { id: true, title: true } }
        }
      });
    }

    if (!tenant) {
      return ApiResponse.error(res, `Website '/sites/${cleanSlug}' was not found`, 404);
    }

    // Save contact message
    const contactMessage = await prisma.contactMessage.create({
      data: {
        tenantId: tenant.id,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'UNREAD'
      }
    });

    // Send in-app notification to the organizer
    if (tenant.ownerUserId) {
      await prisma.notification.create({
        data: {
          tenantId: tenant.id,
          userId: tenant.ownerUserId,
          type: 'SYSTEM',
          channel: 'IN_APP',
          title: `New Inquiry from ${cleanName}`,
          body: cleanSubject ? `${cleanSubject}: ${cleanMessage.substring(0, 100)}...` : cleanMessage.substring(0, 120),
          status: 'PENDING'
        }
      }).catch(err => console.warn('[Notification Error]', err.message));
    }

    // Send email notification to the organizer (async non-blocking)
    if (tenant.owner?.email) {
      EmailService.sendContactInquiryNotification({
        organizerEmail: tenant.owner.email,
        organizerName: tenant.owner.name,
        tenantName: tenant.name,
        senderName: cleanName,
        senderEmail: cleanEmail,
        senderPhone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage
      }).catch(emailErr => console.warn('[Email Warning]', emailErr.message));
    }

    return ApiResponse.created(res, 'Thank you! Your message has been received and our team will get back to you shortly.', contactMessage);
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Get all contact messages for a tenant website
 * GET /api/tenants/:tenantId/contacts
 */
export const getContactMessages = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { status, search } = req.query;

    const where = { tenantId };

    if (status && status !== 'ALL') {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } }
      ];
    }

    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    const unreadCount = await prisma.contactMessage.count({
      where: { tenantId, status: 'UNREAD' }
    });

    return ApiResponse.success(res, 'Contact messages retrieved', {
      messages,
      total: messages.length,
      unreadCount
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Update message status (READ, UNREAD, RESOLVED, ARCHIVED)
 * PATCH /api/tenants/:tenantId/contacts/:messageId/status
 */
export const updateContactMessageStatus = async (req, res, next) => {
  try {
    const { tenantId, messageId } = req.params;
    const { status } = req.body;

    const allowed = ['UNREAD', 'READ', 'RESOLVED', 'ARCHIVED'];
    if (!status || !allowed.includes(status.toUpperCase())) {
      return ApiResponse.error(res, `Status must be one of: ${allowed.join(', ')}`, 400);
    }

    const message = await prisma.contactMessage.findFirst({
      where: { id: messageId, tenantId }
    });

    if (!message) {
      return ApiResponse.error(res, 'Contact message not found', 404);
    }

    const updated = await prisma.contactMessage.update({
      where: { id: messageId },
      data: { status: status.toUpperCase() }
    });

    return ApiResponse.success(res, 'Message status updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * Organizer Protected: Delete contact message
 * DELETE /api/tenants/:tenantId/contacts/:messageId
 */
export const deleteContactMessage = async (req, res, next) => {
  try {
    const { tenantId, messageId } = req.params;

    const message = await prisma.contactMessage.findFirst({
      where: { id: messageId, tenantId }
    });

    if (!message) {
      return ApiResponse.error(res, 'Contact message not found', 404);
    }

    await prisma.contactMessage.delete({
      where: { id: messageId }
    });

    return ApiResponse.success(res, 'Contact message deleted successfully');
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// OFFICIAL PLATFORM CONTACT INFORMATION
// Stored in PlatformSetting under key 'platform_contact' (no duplicate records)
// =============================================================================
const PLATFORM_CONTACT_KEY = 'platform_contact';
const DEFAULT_PLATFORM_CONTACT = {
  email: 'sikanderafridi.854@gmail.com',
  phone: '+923135399064',
  whatsapp: '+923135399064',
};

/**
 * Public: Retrieve official Confera platform contact information
 * GET /api/platform-contact
 */
export const getPlatformContact = async (req, res, next) => {
  try {
    let setting = await prisma.platformSetting.findUnique({
      where: { key: PLATFORM_CONTACT_KEY },
    });

    if (!setting) {
      setting = await prisma.platformSetting.upsert({
        where: { key: PLATFORM_CONTACT_KEY },
        update: {},
        create: {
          key: PLATFORM_CONTACT_KEY,
          value: JSON.stringify(DEFAULT_PLATFORM_CONTACT),
        },
      });
    }

    let contactInfo = { ...DEFAULT_PLATFORM_CONTACT };
    try {
      const parsed = JSON.parse(setting.value);
      contactInfo = {
        email: parsed.email || DEFAULT_PLATFORM_CONTACT.email,
        phone: parsed.phone || DEFAULT_PLATFORM_CONTACT.phone,
        whatsapp: parsed.whatsapp || parsed.phone || DEFAULT_PLATFORM_CONTACT.whatsapp,
      };
    } catch {
      contactInfo = { ...DEFAULT_PLATFORM_CONTACT };
    }

    return ApiResponse.success(res, 'Platform contact information retrieved', contactInfo);
  } catch (error) {
    next(error);
  }
};

/**
 * Super Admin Protected: Update official Confera platform contact information
 * PUT /api/platform-contact
 */
export const updatePlatformContact = async (req, res, next) => {
  try {
    const { email, phone, whatsapp } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return ApiResponse.error(res, 'Please provide a valid official email address', 400);
    }

    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    if (!phone || typeof phone !== 'string' || !phoneRegex.test(phone.trim())) {
      return ApiResponse.error(res, 'Please provide a valid official phone number', 400);
    }

    const cleanWhatsapp = whatsapp ? String(whatsapp).trim() : phone.trim();
    if (!phoneRegex.test(cleanWhatsapp)) {
      return ApiResponse.error(res, 'Please provide a valid WhatsApp number', 400);
    }

    const payload = {
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      whatsapp: cleanWhatsapp,
    };

    const updated = await prisma.platformSetting.upsert({
      where: { key: PLATFORM_CONTACT_KEY },
      update: {
        value: JSON.stringify(payload),
        updatedBy: req.user.id,
      },
      create: {
        key: PLATFORM_CONTACT_KEY,
        value: JSON.stringify(payload),
        updatedBy: req.user.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PLATFORM_CONTACT_UPDATED',
        entityType: 'PlatformSetting',
        entityId: updated.id,
        details: JSON.stringify(payload),
      },
    }).catch(() => {});

    return ApiResponse.success(res, 'Platform contact information updated successfully', payload);
  } catch (error) {
    next(error);
  }
};
