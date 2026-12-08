import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import EmailService from '../services/email.service.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

/**
 * Get all exhibitors for an event/tenant (Organizer view)
 * Supports search, status filtering, category filtering, and pagination
 */
export const getExhibitors = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { search, status, category, page = 1, limit = 50 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * take;

    const where = { tenantId };

    if (status && status !== 'ALL') {
      where.status = status.toUpperCase();
    }

    if (category && category !== 'ALL') {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { companyName: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { boothNumber: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, exhibitors, pendingCount, approvedCount, rejectedCount] = await Promise.all([
      prisma.exhibitor.count({ where }),
      prisma.exhibitor.findMany({
        where,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        skip,
        take,
      }),
      prisma.exhibitor.count({ where: { tenantId, status: 'PENDING' } }),
      prisma.exhibitor.count({ where: { tenantId, status: 'APPROVED' } }),
      prisma.exhibitor.count({ where: { tenantId, status: 'REJECTED' } }),
    ]);

    const totalAll = pendingCount + approvedCount + rejectedCount;

    return ApiResponse.success(res, 'Exhibitors retrieved successfully', {
      exhibitors,
      pagination: {
        total,
        page: pageNum,
        limit: take,
        totalPages: Math.ceil(total / take) || 1,
      },
      counts: {
        total: totalAll,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single exhibitor by ID
 */
export const getExhibitorById = async (req, res, next) => {
  try {
    const { tenantId, exhibitorId } = req.params;

    const exhibitor = await prisma.exhibitor.findFirst({
      where: { id: exhibitorId, tenantId },
      include: {
        event: {
          select: { id: true, title: true, startAt: true, endAt: true, venueName: true },
        },
      },
    });

    if (!exhibitor) {
      return ApiResponse.error(res, 'Exhibitor not found', 404);
    }

    return ApiResponse.success(res, 'Exhibitor details retrieved', exhibitor);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new exhibitor directly (Organizer or Admin action)
 */
export const createExhibitor = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const {
      name,
      companyName,
      email,
      phone,
      description,
      boothNumber,
      hall,
      category = 'GENERAL',
      country,
      logoUrl,
      logoPublicId,
      websiteUrl,
      products,
      status = 'APPROVED',
      order = 0,
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return ApiResponse.error(res, 'Company name is required', 400);
    }

    if (!name || !name.trim()) {
      return ApiResponse.error(res, 'Representative or contact name is required', 400);
    }

    if (!email || !email.trim()) {
      return ApiResponse.error(res, 'Contact email address is required', 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return ApiResponse.error(res, 'Please provide a valid email address', 400);
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { event: true },
    });

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this website', 404);
    }

    const validStatus = ['PENDING', 'APPROVED', 'REJECTED'].includes(status?.toUpperCase())
      ? status.toUpperCase()
      : 'APPROVED';

    const exhibitor = await prisma.exhibitor.create({
      data: {
        tenantId,
        eventId: tenant.event.id,
        name: name.trim(),
        companyName: companyName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        description: description?.trim() || null,
        boothNumber: boothNumber?.trim() || null,
        hall: hall?.trim() || null,
        category: category?.trim() || 'GENERAL',
        country: country?.trim() || null,
        logoUrl: logoUrl?.trim() || null,
        logoPublicId: logoPublicId?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
        products: products
          ? typeof products === 'string'
            ? products.trim()
            : JSON.stringify(products)
          : null,
        status: validStatus,
        order: Number(order) || 0,
        approvedAt: validStatus === 'APPROVED' ? new Date() : null,
      },
    });

    return ApiResponse.created(res, 'Exhibitor registered successfully', exhibitor);
  } catch (error) {
    next(error);
  }
};

/**
 * Update exhibitor record
 */
export const updateExhibitor = async (req, res, next) => {
  try {
    const { tenantId, exhibitorId } = req.params;
    const {
      name,
      companyName,
      email,
      phone,
      description,
      boothNumber,
      hall,
      category,
      country,
      logoUrl,
      logoPublicId,
      websiteUrl,
      products,
      status,
      order,
    } = req.body;

    const existing = await prisma.exhibitor.findFirst({
      where: { id: exhibitorId, tenantId },
    });

    if (!existing) {
      return ApiResponse.error(res, 'Exhibitor record not found', 404);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return ApiResponse.error(res, 'Invalid email address provided', 400);
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (companyName !== undefined) updateData.companyName = companyName.trim();
    if (email !== undefined) updateData.email = email.trim().toLowerCase();
    if (phone !== undefined) updateData.phone = phone?.trim() || null;
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (boothNumber !== undefined) updateData.boothNumber = boothNumber?.trim() || null;
    if (hall !== undefined) updateData.hall = hall?.trim() || null;
    if (category !== undefined) updateData.category = category?.trim() || 'GENERAL';
    if (country !== undefined) updateData.country = country?.trim() || null;
    if (logoUrl !== undefined) updateData.logoUrl = logoUrl?.trim() || null;
    if (logoPublicId !== undefined) updateData.logoPublicId = logoPublicId?.trim() || null;
    if (websiteUrl !== undefined) updateData.websiteUrl = websiteUrl?.trim() || null;
    if (products !== undefined) {
      updateData.products = typeof products === 'string' ? products.trim() : JSON.stringify(products);
    }
    if (order !== undefined) updateData.order = Number(order) || 0;

    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status.toUpperCase())) {
      const newStatus = status.toUpperCase();
      updateData.status = newStatus;
      if (newStatus === 'APPROVED' && existing.status !== 'APPROVED') {
        updateData.approvedAt = new Date();
      } else if (newStatus === 'REJECTED' && existing.status !== 'REJECTED') {
        updateData.rejectedAt = new Date();
      }
    }

    const updated = await prisma.exhibitor.update({
      where: { id: exhibitorId },
      data: updateData,
    });

    return ApiResponse.success(res, 'Exhibitor updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * Approve or Reject exhibitor
 */
export const updateExhibitorStatus = async (req, res, next) => {
  try {
    const { tenantId, exhibitorId } = req.params;
    const { status, rejectionReason, boothNumber, hall } = req.body;

    if (!status || !['PENDING', 'APPROVED', 'REJECTED'].includes(status.toUpperCase())) {
      return ApiResponse.error(res, 'Status must be PENDING, APPROVED, or REJECTED', 400);
    }

    const newStatus = status.toUpperCase();

    const existing = await prisma.exhibitor.findFirst({
      where: { id: exhibitorId, tenantId },
      include: { tenant: true },
    });

    if (!existing) {
      return ApiResponse.error(res, 'Exhibitor not found', 404);
    }

    const updateData = {
      status: newStatus,
      rejectionReason: newStatus === 'REJECTED' ? (rejectionReason || null) : null,
      approvedAt: newStatus === 'APPROVED' ? new Date() : null,
      rejectedAt: newStatus === 'REJECTED' ? new Date() : null,
    };

    if (boothNumber !== undefined) updateData.boothNumber = boothNumber?.trim() || null;
    if (hall !== undefined) updateData.hall = hall?.trim() || null;

    const updated = await prisma.exhibitor.update({
      where: { id: exhibitorId },
      data: updateData,
    });

    // Notify exhibitor via async email
    try {
      if (EmailService.sendExhibitorStatusEmail) {
        EmailService.sendExhibitorStatusEmail({
          exhibitorEmail: updated.email,
          contactName: updated.name,
          companyName: updated.companyName,
          tenantName: existing.tenant.name,
          status: newStatus,
          boothNumber: updated.boothNumber,
          hall: updated.hall,
          rejectionReason,
        }).catch((e) => console.error('Exhibitor status email notification failed:', e.message));
      }
    } catch (e) {
      // Non-blocking email
    }

    return ApiResponse.success(
      res,
      `Exhibitor ${newStatus === 'APPROVED' ? 'approved' : newStatus === 'REJECTED' ? 'rejected' : 'status updated'} successfully`,
      updated
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete exhibitor
 */
export const deleteExhibitor = async (req, res, next) => {
  try {
    const { tenantId, exhibitorId } = req.params;

    const existing = await prisma.exhibitor.findFirst({
      where: { id: exhibitorId, tenantId },
    });

    if (!existing) {
      return ApiResponse.error(res, 'Exhibitor not found', 404);
    }

    if (existing.logoPublicId) {
      await deleteFromCloudinary(existing.logoPublicId).catch(() => {});
    }

    await prisma.exhibitor.delete({
      where: { id: exhibitorId },
    });

    return ApiResponse.success(res, 'Exhibitor removed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Public Exhibitor Application (e.g. from Exhibition & Trade Show website)
 * Creates a PENDING exhibitor record awaiting organizer review
 */
export const publicApplyExhibitor = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const {
      name,
      companyName,
      email,
      phone,
      description,
      category = 'GENERAL',
      country,
      websiteUrl,
      products,
      boothPreference,
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return ApiResponse.error(res, 'Please provide your company or brand name', 400);
    }

    if (!name || name.trim().length < 2) {
      return ApiResponse.error(res, 'Please provide the representative contact name', 400);
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return ApiResponse.error(res, 'Please provide a valid company email address', 400);
    }

    const cleanSlug = slug.toLowerCase().trim();
    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      include: { event: true, owner: true },
    });

    if (!tenant) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: 'tech-innovators-2026' },
        include: { event: true, owner: true },
      });
    }

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this exhibition', 404);
    }

    const exhibitor = await prisma.exhibitor.create({
      data: {
        tenantId: tenant.id,
        eventId: tenant.event.id,
        name: name.trim(),
        companyName: companyName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        description: description?.trim() || null,
        boothNumber: boothPreference?.trim() || null,
        category: category?.trim() || 'GENERAL',
        country: country?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
        products: products
          ? typeof products === 'string'
            ? products.trim()
            : JSON.stringify(products)
          : null,
        status: 'PENDING',
      },
    });

    // Create in-app notification for organizer
    try {
      await prisma.notification.create({
        data: {
          tenantId: tenant.id,
          userId: tenant.ownerUserId,
          type: 'EXHIBITOR_APPLICATION',
          title: `New Exhibitor Application: ${companyName}`,
          message: `${name} has submitted an exhibitor booth application for ${companyName} (${category}).`,
          link: `/builder/${tenant.id}?tab=exhibitors`,
        },
      });
    } catch (notifErr) {
      // Non-blocking notification
    }

    // Send email alert to organizer
    try {
      if (EmailService.sendExhibitorApplicationNotification && tenant.owner?.email) {
        EmailService.sendExhibitorApplicationNotification({
          organizerEmail: tenant.owner.email,
          tenantName: tenant.name,
          companyName: companyName.trim(),
          contactName: name.trim(),
          contactEmail: email.trim(),
          category,
          boothPreference,
        }).catch((e) => console.error('Exhibitor application email failed:', e.message));
      }
    } catch (e) {
      // Non-blocking
    }

    return ApiResponse.created(
      res,
      'Thank you! Your exhibitor booth application has been received and is pending organizer approval.',
      exhibitor
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Public Exhibitors Directory for Website Preview and Live Website
 * Returns APPROVED exhibitors
 */
export const getPublicExhibitors = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { category, search } = req.query;

    const cleanSlug = slug.toLowerCase().trim();
    let tenant = await prisma.tenant.findUnique({
      where: { slug: cleanSlug },
      select: { id: true },
    });

    if (!tenant) {
      tenant = await prisma.tenant.findUnique({
        where: { slug: 'tech-innovators-2026' },
        select: { id: true },
      });
    }

    if (!tenant) {
      return ApiResponse.error(res, 'Event website not found', 404);
    }

    const where = {
      tenantId: tenant.id,
      status: 'APPROVED',
    };

    if (category && category !== 'All' && category !== 'ALL') {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { companyName: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        { boothNumber: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const exhibitors = await prisma.exhibitor.findMany({
      where,
      orderBy: [{ order: 'asc' }, { companyName: 'asc' }],
    });

    return ApiResponse.success(res, 'Approved exhibitors directory retrieved', exhibitors);
  } catch (error) {
    next(error);
  }
};
