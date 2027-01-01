import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { syncDefaultTemplates } from '../config/defaultTemplates.js';

// =============================================================================
// 1. DASHBOARD OVERVIEW & METRICS
// =============================================================================
export const getDashboardOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalOrganizers,
      totalAttendees,
      totalTenants,
      publishedTenants,
      draftTenants,
      suspendedTenants,
      totalRegistrations,
      confirmedRegistrations,
      checkedInRegistrations,
      totalSpeakers,
      totalSessions,
      recentOrganizers,
      recentTenants,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'ORGANIZER' } }),
      prisma.user.count({ where: { role: 'ATTENDEE' } }),
      prisma.tenant.count(),
      prisma.tenant.count({ where: { isPublished: true } }),
      prisma.tenant.count({ where: { isPublished: false, status: 'DRAFT' } }),
      prisma.tenant.count({ where: { status: 'SUSPENDED' } }),
      prisma.registration.count(),
      prisma.registration.count({ where: { status: 'CONFIRMED' } }),
      prisma.registration.count({ where: { checkedIn: true } }),
      prisma.speaker.count(),
      prisma.session.count(),
      // 5 most recent organizers
      prisma.user.findMany({
        where: { role: 'ORGANIZER' },
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          isEmailVerified: true,
          avatarUrl: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { tenantsOwned: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // 5 most recent event websites
      prisma.tenant.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          eventType: true,
          status: true,
          isPublished: true,
          createdAt: true,
          owner: {
            select: { id: true, name: true, email: true },
          },
          event: {
            select: { id: true, title: true, startAt: true, endAt: true, isOnline: true },
          },
          _count: {
            select: { registrations: true, speakers: true, sessions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // 10 most recent audit logs
      prisma.auditLog.findMany({
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    // Breakdown of websites by event type
    const eventTypeBreakdown = await prisma.tenant.groupBy({
      by: ['eventType'],
      _count: { id: true },
    });

    // Breakdown of registrations by ticket type
    const ticketTypeBreakdown = await prisma.registration.groupBy({
      by: ['ticketType'],
      _count: { id: true },
    });

    // Calculate 6-month growth trend
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleString('en-US', { month: 'short' }),
      });
    }

    const allOrganizers = await prisma.user.findMany({
      where: { role: 'ORGANIZER' },
      select: { createdAt: true },
    });

    const allRegs = await prisma.registration.findMany({
      select: { createdAt: true },
    });

    const growthTrend = months.map((m) => {
      const orgCount = allOrganizers.filter((o) => {
        const d = new Date(o.createdAt);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      }).length;
      const regCount = allRegs.filter((r) => {
        const d = new Date(r.createdAt);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      }).length;
      return {
        month: m.label,
        organizers: orgCount,
        registrations: regCount,
      };
    });

    const memoryUsage = process.memoryUsage();

    return ApiResponse.success(res, 'Dashboard overview metrics retrieved', {
      totals: {
        users: totalUsers,
        totalUsers,
        totalOrganizers,
        totalAttendees,
        totalWebsites: totalTenants,
        tenants: totalTenants,
        publishedWebsites: publishedTenants,
        draftWebsites: draftTenants,
        suspendedWebsites: suspendedTenants,
        totalRegistrations,
        registrations: totalRegistrations,
        confirmedRegistrations,
        checkedInRegistrations,
        totalSpeakers,
        speakers: totalSpeakers,
        totalSessions,
        sessions: totalSessions,
      },
      growthTrend,
      breakdowns: {
        eventTypeBreakdown,
        ticketTypeBreakdown,
      },
      recent: {
        organizers: recentOrganizers,
        websites: recentTenants,
        auditLogs: recentAuditLogs,
      },
      system: {
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        memoryTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
        platform: process.platform,
        database: 'HEALTHY (PostgreSQL active)',
        environment: process.env.NODE_ENV || 'development',
      },
    });
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 2. ORGANIZER MANAGEMENT
// =============================================================================
export const listOrganizers = async (req, res, next) => {
  try {
    const {
      search,
      status,
      dateFrom,
      dateTo,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {
      role: 'ORGANIZER',
    };

    if (status) where.status = status;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const validSortFields = ['createdAt', 'name', 'email', 'status', 'lastLoginAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderDirection = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';

    const [organizers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          isEmailVerified: true,
          avatarUrl: true,
          phone: true,
          bio: true,
          timezone: true,
          lastLoginAt: true,
          createdAt: true,
          tenantsOwned: {
            select: {
              id: true,
              name: true,
              slug: true,
              eventType: true,
              status: true,
              isPublished: true,
              createdAt: true,
              _count: { select: { registrations: true } },
            },
          },
          _count: {
            select: { tenantsOwned: true, auditLogs: true },
          },
        },
        orderBy: { [sortField]: orderDirection },
        skip,
        take,
      }),
      prisma.user.count({ where }),
    ]);

    return ApiResponse.success(res, 'Organizers retrieved', {
      organizers,
      users: organizers,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizerDetails = async (req, res, next) => {
  try {
    const { organizerId } = req.params;

    const organizer = await prisma.user.findUnique({
      where: { id: organizerId },
      select: {
        id: true,
        email: true,
        name: true,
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
        tenantsOwned: {
          include: {
            event: true,
            themeConfig: true,
            _count: {
              select: { registrations: true, speakers: true, sessions: true, sponsors: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' },
          take: 15,
        },
      },
    });

    if (!organizer) {
      return ApiResponse.error(res, 'Organizer not found', 404);
    }

    return ApiResponse.success(res, 'Organizer details retrieved', organizer);
  } catch (error) {
    next(error);
  }
};

export const updateOrganizerStatus = async (req, res, next) => {
  try {
    const { organizerId } = req.params;
    const { status, reason } = req.body;

    if (!['ACTIVE', 'SUSPENDED', 'PENDING'].includes(status)) {
      return ApiResponse.error(res, 'Status must be ACTIVE, SUSPENDED, or PENDING', 400);
    }

    const organizer = await prisma.user.findUnique({ where: { id: organizerId } });
    if (!organizer) {
      return ApiResponse.error(res, 'Organizer not found', 404);
    }

    if (organizer.role === 'SUPER_ADMIN') {
      return ApiResponse.error(res, 'Cannot modify status of a Super Admin account', 400);
    }

    const updated = await prisma.user.update({
      where: { id: organizerId },
      data: { status },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: `ORGANIZER_${status}`,
        entityType: 'User',
        entityId: organizerId,
        details: JSON.stringify({
          targetEmail: organizer.email,
          previousStatus: organizer.status,
          newStatus: status,
          reason: reason || 'Super Admin action',
        }),
      },
    }).catch(() => {});

    // Create system notification
    await prisma.notification.create({
      data: {
        type: 'SYSTEM',
        title: `Organizer Account ${status}`,
        body: `Organizer "${organizer.name}" (${organizer.email}) has been set to ${status}.`,
        status: 'DELIVERED',
        isRead: false,
      },
    }).catch(() => {});

    return ApiResponse.success(res, `Organizer status updated to ${status}`, updated);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 3. WEBSITE MANAGEMENT (Super Admin Moderation Only)
// =============================================================================
export const listWebsites = async (req, res, next) => {
  try {
    const {
      search,
      status,
      eventType,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (status) where.status = status;
    if (eventType) where.eventType = eventType;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { owner: { name: { contains: search, mode: 'insensitive' } } },
        { owner: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const validSortFields = ['createdAt', 'name', 'status', 'isPublished'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderDirection = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';

    const [websites, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        include: {
          owner: {
            select: { id: true, name: true, email: true, status: true },
          },
          event: {
            select: {
              id: true,
              title: true,
              startAt: true,
              endAt: true,
              venueName: true,
              isOnline: true,
              capacity: true,
              status: true,
            },
          },
          themeConfig: {
            select: { templateKey: true, primaryColor: true, logoUrl: true },
          },
          _count: {
            select: {
              registrations: true,
              speakers: true,
              sessions: true,
              sponsors: true,
            },
          },
        },
        orderBy: { [sortField]: orderDirection },
        skip,
        take,
      }),
      prisma.tenant.count({ where }),
    ]);

    return ApiResponse.success(res, 'Websites retrieved', {
      websites,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getWebsiteDetails = async (req, res, next) => {
  try {
    const { tenantId } = req.params;

    const website = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        owner: {
          select: { id: true, name: true, email: true, phone: true, status: true },
        },
        event: true,
        themeConfig: true,
        speakers: { take: 10, orderBy: { order: 'asc' } },
        sessions: { take: 10, orderBy: { startAt: 'asc' } },
        sponsors: { take: 10, orderBy: { order: 'asc' } },
        announcements: { take: 5, orderBy: { publishedAt: 'desc' } },
        _count: {
          select: {
            registrations: true,
            speakers: true,
            sessions: true,
            sponsors: true,
            announcements: true,
          },
        },
      },
    });

    if (!website) {
      return ApiResponse.error(res, 'Website not found', 404);
    }

    return ApiResponse.success(res, 'Website details retrieved', website);
  } catch (error) {
    next(error);
  }
};

export const updateWebsiteStatus = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { status, reason } = req.body;

    if (!['PUBLISHED', 'DRAFT', 'SUSPENDED', 'ARCHIVED'].includes(status)) {
      return ApiResponse.error(res, 'Status must be PUBLISHED, DRAFT, SUSPENDED, or ARCHIVED', 400);
    }

    const isPublished = status === 'PUBLISHED';
    const publishedAt = isPublished ? new Date() : undefined;

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        status,
        isPublished,
        ...(publishedAt && { publishedAt }),
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: req.user.id,
        action: `WEBSITE_${status}`,
        entityType: 'Tenant',
        entityId: tenantId,
        details: JSON.stringify({
          websiteName: updated.name,
          slug: updated.slug,
          newStatus: status,
          reason: reason || 'Super Admin moderation',
        }),
      },
    }).catch(() => {});

    // Create notification
    await prisma.notification.create({
      data: {
        tenantId,
        type: 'SYSTEM',
        title: `Website Moderation: ${status}`,
        body: `Website "${updated.name}" (/sites/${updated.slug}) status was changed to ${status}.`,
        status: 'DELIVERED',
        isRead: false,
      },
    }).catch(() => {});

    return ApiResponse.success(res, `Website status updated to ${status}`, updated);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 4. TEMPLATE MANAGEMENT
// =============================================================================
export const listTemplates = async (req, res, next) => {
  try {
    const { category, isActive } = req.query;

    await syncDefaultTemplates(prisma);

    const where = { isArchived: false };
    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const templates = await prisma.template.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });

    return ApiResponse.success(res, 'Templates retrieved', templates);
  } catch (error) {
    next(error);
  }
};

export const createTemplate = async (req, res, next) => {
  try {
    const { key, name, category, description, thumbnailUrl, previewUrl, features, config, isActive = true } = req.body;

    if (!key || !name) {
      return ApiResponse.error(res, 'Template key and name are required', 400);
    }

    const cleanKey = key.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-');
    const existing = await prisma.template.findUnique({ where: { key: cleanKey } });
    if (existing) {
      return ApiResponse.error(res, 'A template with this key already exists', 409);
    }

    const template = await prisma.template.create({
      data: {
        key: cleanKey,
        name: name.trim(),
        category: category || 'Technology',
        description: description?.trim() || null,
        thumbnailUrl: thumbnailUrl?.trim() || '/images/conference-hero-bg.jpg',
        previewUrl: previewUrl?.trim() || `/sites/${cleanKey}`,
        features: features ? (typeof features === 'string' ? features : JSON.stringify(features)) : null,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : null,
        isActive: Boolean(isActive),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'TEMPLATE_CREATED',
        entityType: 'Template',
        entityId: template.id,
        details: JSON.stringify({ key: template.key, name: template.name }),
      },
    }).catch(() => {});

    return ApiResponse.created(res, 'Template created successfully', template);
  } catch (error) {
    next(error);
  }
};

export const updateTemplate = async (req, res, next) => {
  try {
    const { templateId } = req.params;
    const { name, category, description, thumbnailUrl, previewUrl, features, config, isActive, isArchived, order } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (category !== undefined) updateData.category = category.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl ? thumbnailUrl.trim() : null;
    if (previewUrl !== undefined) updateData.previewUrl = previewUrl ? previewUrl.trim() : null;
    if (features !== undefined) updateData.features = typeof features === 'string' ? features : JSON.stringify(features);
    if (config !== undefined) updateData.config = typeof config === 'string' ? config : JSON.stringify(config);
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (isArchived !== undefined) updateData.isArchived = Boolean(isArchived);
    if (order !== undefined) updateData.order = Number(order) || 0;

    const updated = await prisma.template.update({
      where: { id: templateId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'TEMPLATE_UPDATED',
        entityType: 'Template',
        entityId: templateId,
        details: JSON.stringify(updateData),
      },
    }).catch(() => {});

    return ApiResponse.success(res, 'Template updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTemplate = async (req, res, next) => {
  try {
    const { templateId } = req.params;

    // Soft archive rather than hard delete to prevent breaking active sites
    await prisma.template.update({
      where: { id: templateId },
      data: { isArchived: true, isActive: false },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'TEMPLATE_ARCHIVED',
        entityType: 'Template',
        entityId: templateId,
      },
    }).catch(() => {});

    return ApiResponse.success(res, 'Template archived successfully');
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 5. PLATFORM SETTINGS
// =============================================================================
export const getPlatformSettings = async (req, res, next) => {
  try {
    const settings = await prisma.platformSetting.findMany();
    const map = {};
    settings.forEach((s) => {
      try {
        map[s.key] = JSON.parse(s.value);
      } catch {
        map[s.key] = s.value;
      }
    });

    return ApiResponse.success(res, 'Platform settings retrieved', map);
  } catch (error) {
    next(error);
  }
};

export const updatePlatformSetting = async (req, res, next) => {
  try {
    const { key } = req.params;
    const value = req.body;

    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    const updated = await prisma.platformSetting.upsert({
      where: { key },
      update: {
        value: stringValue,
        updatedBy: req.user.id,
      },
      create: {
        key,
        value: stringValue,
        updatedBy: req.user.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PLATFORM_SETTING_UPDATED',
        entityType: 'PlatformSetting',
        entityId: updated.id,
        details: JSON.stringify({ key }),
      },
    }).catch(() => {});

    let parsed = updated.value;
    try {
      parsed = JSON.parse(updated.value);
    } catch {}

    return ApiResponse.success(res, `Setting '${key}' updated successfully`, parsed);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 6. REPORTS & ANALYTICS
// =============================================================================
export const getReports = async (req, res, next) => {
  try {
    const { range = '30d' } = req.query;

    const daysMap = { '7d': 7, '30d': 30, '90d': 90, '1y': 365, all: 3650 };
    const days = daysMap[range] || 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [organizers, tenants, registrations, speakers, sessions] = await Promise.all([
      prisma.user.findMany({
        where: { role: 'ORGANIZER', createdAt: { gte: startDate } },
        select: { id: true, createdAt: true, status: true },
      }),
      prisma.tenant.findMany({
        where: { createdAt: { gte: startDate } },
        select: { id: true, eventType: true, status: true, isPublished: true, createdAt: true },
      }),
      prisma.registration.findMany({
        where: { createdAt: { gte: startDate } },
        select: { id: true, ticketType: true, status: true, checkedIn: true, createdAt: true },
      }),
      prisma.speaker.count({ where: { createdAt: { gte: startDate } } }),
      prisma.session.count({ where: { createdAt: { gte: startDate } } }),
    ]);

    // Aggregate summary
    const summary = {
      newOrganizers: organizers.length,
      newWebsites: tenants.length,
      newRegistrations: registrations.length,
      publishedWebsites: tenants.filter((t) => t.isPublished).length,
      draftWebsites: tenants.filter((t) => !t.isPublished).length,
      checkedInAttendees: registrations.filter((r) => r.checkedIn).length,
      newSpeakers: speakers,
      newSessions: sessions,
    };

    return ApiResponse.success(res, 'Reports generated successfully', {
      range,
      startDate,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const exportReportCsv = async (req, res, next) => {
  try {
    const { type = 'organizers' } = req.query;

    if (type === 'organizers') {
      const users = await prisma.user.findMany({
        where: { role: 'ORGANIZER' },
        include: { _count: { select: { tenantsOwned: true } } },
        orderBy: { createdAt: 'desc' },
      });

      const headers = ['ID', 'Name', 'Email', 'Status', 'Websites Count', 'Email Verified', 'Last Login', 'Created At'];
      const rows = users.map((u) => [
        `"${u.id}"`,
        `"${u.name.replace(/"/g, '""')}"`,
        `"${u.email}"`,
        `"${u.status}"`,
        u._count.tenantsOwned,
        u.isEmailVerified ? 'Yes' : 'No',
        u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : 'Never',
        new Date(u.createdAt).toISOString(),
      ]);

      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=confera_organizers_${Date.now()}.csv`);
      return res.status(200).send(csv);
    }

    if (type === 'websites') {
      const websites = await prisma.tenant.findMany({
        include: {
          owner: { select: { name: true, email: true } },
          _count: { select: { registrations: true, speakers: true, sessions: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const headers = ['ID', 'Website Name', 'Slug', 'Owner Name', 'Owner Email', 'Event Type', 'Status', 'Published', 'Attendees', 'Created At'];
      const rows = websites.map((w) => [
        `"${w.id}"`,
        `"${w.name.replace(/"/g, '""')}"`,
        `"${w.slug}"`,
        `"${(w.owner?.name || '').replace(/"/g, '""')}"`,
        `"${w.owner?.email || ''}"`,
        `"${w.eventType}"`,
        `"${w.status}"`,
        w.isPublished ? 'Yes' : 'No',
        w._count.registrations,
        new Date(w.createdAt).toISOString(),
      ]);

      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=confera_websites_${Date.now()}.csv`);
      return res.status(200).send(csv);
    }

    if (type === 'registrations') {
      const registrations = await prisma.registration.findMany({
        include: {
          tenant: { select: { name: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 2000,
      });

      const headers = ['Ticket Code', 'Website', 'Attendee Name', 'Attendee Email', 'Ticket Type', 'Status', 'Checked In', 'Registered At'];
      const rows = registrations.map((r) => [
        `"${r.ticketCode}"`,
        `"${(r.tenant?.name || '').replace(/"/g, '""')}"`,
        `"${r.attendeeName.replace(/"/g, '""')}"`,
        `"${r.attendeeEmail}"`,
        `"${r.ticketType}"`,
        `"${r.status}"`,
        r.checkedIn ? 'Yes' : 'No',
        new Date(r.createdAt).toISOString(),
      ]);

      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=confera_registrations_${Date.now()}.csv`);
      return res.status(200).send(csv);
    }

    return ApiResponse.error(res, 'Invalid export type. Use: organizers, websites, or registrations', 400);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 7. NOTIFICATIONS
// =============================================================================
export const listNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (unreadOnly === 'true') where.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { isRead: false } }),
    ]);

    return ApiResponse.success(res, 'Notifications retrieved', {
      notifications,
      unreadCount,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    if (notificationId === 'all') {
      await prisma.notification.updateMany({
        where: { isRead: false },
        data: { isRead: true, readAt: new Date() },
      });
      return ApiResponse.success(res, 'All notifications marked as read');
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() },
    });

    return ApiResponse.success(res, 'Notification marked as read', updated);
  } catch (error) {
    next(error);
  }
};

// =============================================================================
// 8. AUDIT LOGS (Query with search, actions, user, date)
// =============================================================================
export const getAuditLogs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 25,
      action,
      search,
      dateFrom,
      dateTo,
    } = req.query;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (action) where.action = action;
    if (search) {
      where.OR = [
        { action: { contains: search, mode: 'insensitive' } },
        { details: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, name: true, role: true } },
          tenant: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return ApiResponse.success(res, 'Audit logs retrieved', {
      logs,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getDashboardOverview,
  listOrganizers,
  getOrganizerDetails,
  updateOrganizerStatus,
  listWebsites,
  getWebsiteDetails,
  updateWebsiteStatus,
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  getPlatformSettings,
  updatePlatformSetting,
  getReports,
  exportReportCsv,
  listNotifications,
  markNotificationRead,
  getAuditLogs,
};
