import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import cloudinary from '../config/cloudinary.js';

// Default conference template configuration
export const DEFAULT_TEMPLATE = {
  name: 'Standard Conference',
  primaryColor: '#f97316',
  secondaryColor: '#0f172a',
  accentColor: '#ea580c',
  backgroundColor: '#ffffff',
  textColor: '#0f172a',
  fontHeading: 'Inter',
  fontBody: 'Inter',
  heroTitle: 'Professional Planning for Successful Conferences',
  heroSubtitle: 'Elevate your corporate conference experience with our professional planning and management services.',
  heroCtaText: 'Register Now',
  heroBannerUrl: '/images/conference-speaker.webp',
  sectionsConfig: JSON.stringify([
    { id: 'hero', name: 'Conference Hero Banner', enabled: true, order: 0 },
    { id: 'about', name: 'About The Conference', enabled: true, order: 1 },
    { id: 'speakers', name: 'Keynote Speakers', enabled: true, order: 2 },
    { id: 'agenda', name: 'Conference Schedule', enabled: true, order: 3 },
    { id: 'sponsors', name: 'Partners & Sponsors', enabled: true, order: 4 },
    { id: 'tickets', name: 'Conference Passes', enabled: true, order: 5 },
    { id: 'registration', name: 'Registration', enabled: true, order: 6 }
  ])
};

export const STARTER_TEMPLATES = {
  default: DEFAULT_TEMPLATE,
  'design-conference': {
    name: 'Design Conference',
    primaryColor: '#6366f1',
    secondaryColor: '#0f172a',
    accentColor: '#818cf8',
    backgroundColor: '#ffffff',
    textColor: '#101114',
    fontHeading: 'Poppins',
    fontBody: 'Inter',
    heroTitle: 'San Diego Design Conference',
    heroSubtitle: 'Connect. Learn. Innovate. At the intersection of creative technology and human experience.',
    heroCtaText: 'Get Tickets',
    heroBannerUrl: '/templates/conference/images/hero/hero-bg.jpg',
    sectionsConfig: JSON.stringify({
      stat1Val: '2,500+', stat1Label: 'Attendees',
      stat2Val: '40+', stat2Label: 'Visionary Speakers',
      stat3Val: '48', stat3Label: 'Keynote Sessions',
      stat4Val: '16', stat4Label: 'Master Workshops',
      tier1Name: 'Standard Pass', tier1Price: '$149',
      tier2Name: 'VIP Delegate', tier2Price: '$299',
      tier3Name: 'All-Access Executive', tier3Price: '$499',
      images: {
        heroBg: '/templates/conference/images/hero/hero-bg.jpg',
        heroSecondary: '/templates/conference/images/hero/hero-secondary.jpg',
        introImg: '/templates/conference/images/introduction/intro-stage.jpg',
        feature1: '/templates/conference/images/features/feature-1.png',
        feature2: '/templates/conference/images/features/feature-2.png',
        feature3: '/templates/conference/images/features/feature-3.png',
        feature4: '/templates/conference/images/features/feature-4.png',
      }
    })
  }
};

export const getMyTenants = async (req, res, next) => {
  try {
    const tenants = await prisma.tenant.findMany({
      where: { ownerUserId: req.user.id },
      include: {
        event: true,
        themeConfig: true,
        _count: {
          select: {
            registrations: true,
            speakers: true,
            sessions: true,
            contactMessages: true,
            subscribers: true,
            exhibitors: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return ApiResponse.success(res, 'Organized websites retrieved', tenants);
  } catch (error) {
    next(error);
  }
};

export const createTenant = async (req, res, next) => {
  try {
    const {
      name,
      slug,
      eventType = 'CONFERENCE',
      templateKey = 'default',
      title,
      startAt,
      endAt,
      isOnline = false,
      venueName,
      capacity = 500
    } = req.body;

    if (!name || !slug) {
      return ApiResponse.error(res, 'Website name and unique URL slug are required', 400);
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');

    const existingSlug = await prisma.tenant.findUnique({
      where: { slug: cleanSlug }
    });

    if (existingSlug) {
      return ApiResponse.error(res, 'This website URL slug is already taken. Please choose another.', 409);
    }

    const selectedTemplate = STARTER_TEMPLATES[templateKey] || DEFAULT_TEMPLATE;

    const now = new Date();
    const defaultStart = startAt ? new Date(startAt) : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const defaultEnd = endAt ? new Date(endAt) : new Date(defaultStart.getTime() + 8 * 60 * 60 * 1000);

    // Create tenant + event + theme config atomically
    const newTenant = await prisma.tenant.create({
      data: {
        ownerUserId: req.user.id,
        name: name.trim(),
        slug: cleanSlug,
        eventType,
        status: 'DRAFT',
        isPublished: false,
        event: {
          create: {
            title: title || name,
            tagline: selectedTemplate.heroSubtitle,
            description: `Welcome to ${name}. Join industry leaders, experts, and peers for this landmark event.`,
            type: eventType,
            startAt: defaultStart,
            endAt: defaultEnd,
            isOnline,
            venueName: isOnline ? 'Online Broadcast' : (venueName || 'Convention Hall A'),
            venueAddress: isOnline ? 'Interactive Live Webinar Platform' : '100 Innovation Blvd, Silicon City',
            capacity: Number(capacity) || 500
          }
        },
        themeConfig: {
          create: {
            templateKey,
            primaryColor: selectedTemplate.primaryColor,
            secondaryColor: selectedTemplate.secondaryColor,
            accentColor: selectedTemplate.accentColor,
            backgroundColor: selectedTemplate.backgroundColor,
            textColor: selectedTemplate.textColor,
            fontHeading: selectedTemplate.fontHeading,
            fontBody: selectedTemplate.fontBody,
            heroTitle: selectedTemplate.heroTitle,
            heroSubtitle: selectedTemplate.heroSubtitle,
            heroCtaText: selectedTemplate.heroCtaText,
            sectionsConfig: selectedTemplate.sectionsConfig
          }
        }
      },
      include: {
        event: true,
        themeConfig: true
      }
    });

    return ApiResponse.created(res, 'Website created successfully', newTenant);
  } catch (error) {
    next(error);
  }
};

export const getTenantDetails = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.params.tenantId },
      include: {
        event: true,
        themeConfig: true,
        speakers: { orderBy: { order: 'asc' } },
        sponsors: { orderBy: { order: 'asc' } },
        sessions: { orderBy: { startAt: 'asc' } },
        announcements: { orderBy: { publishedAt: 'desc' } },
        _count: {
          select: {
            registrations: true,
            speakers: true,
            sessions: true,
            sponsors: true,
            contactMessages: true,
            subscribers: true,
            exhibitors: true
          }
        }
      }
    });

    if (!tenant) {
      return ApiResponse.error(res, 'Website not found', 404);
    }

    return ApiResponse.success(res, 'Website details retrieved', tenant);
  } catch (error) {
    next(error);
  }
};

export const updateTenant = async (req, res, next) => {
  try {
    const {
      name,
      slug,
      domain,
      eventType,
      title,
      tagline,
      description,
      startAt,
      endAt,
      timezone,
      venueName,
      venueAddress,
      isOnline,
      streamUrl,
      capacity
    } = req.body;

    const tenantId = req.params.tenantId;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (eventType) updateData.eventType = eventType;
    if (domain !== undefined) updateData.domain = domain ? domain.trim() : null;

    if (slug) {
      const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
      const existing = await prisma.tenant.findFirst({
        where: {
          slug: cleanSlug,
          NOT: { id: tenantId }
        }
      });
      if (existing) {
        return ApiResponse.error(res, 'URL slug already in use by another website', 409);
      }
      updateData.slug = cleanSlug;
    }

    // Process event updates if any event fields are provided
    const eventUpdateData = {};
    if (title !== undefined) eventUpdateData.title = title.trim();
    if (tagline !== undefined) eventUpdateData.tagline = tagline ? tagline.trim() : null;
    if (description !== undefined) eventUpdateData.description = description ? description.trim() : null;
    if (eventType !== undefined) eventUpdateData.type = eventType;
    if (startAt) eventUpdateData.startAt = new Date(startAt);
    if (endAt) eventUpdateData.endAt = new Date(endAt);
    if (timezone !== undefined) eventUpdateData.timezone = timezone;
    if (venueName !== undefined) eventUpdateData.venueName = venueName ? venueName.trim() : null;
    if (venueAddress !== undefined) eventUpdateData.venueAddress = venueAddress ? venueAddress.trim() : null;
    if (isOnline !== undefined) eventUpdateData.isOnline = Boolean(isOnline);
    if (streamUrl !== undefined) eventUpdateData.streamUrl = streamUrl ? streamUrl.trim() : null;
    if (capacity !== undefined) eventUpdateData.capacity = Number(capacity) || 500;

    if (Object.keys(eventUpdateData).length > 0) {
      updateData.event = {
        upsert: {
          create: {
            title: title || name || 'Upcoming Event',
            startAt: startAt ? new Date(startAt) : new Date(Date.now() + 14 * 86400000),
            endAt: endAt ? new Date(endAt) : new Date(Date.now() + 15 * 86400000),
            ...eventUpdateData
          },
          update: eventUpdateData
        }
      };
    }

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: updateData,
      include: { event: true, themeConfig: true }
    });

    return ApiResponse.success(res, 'Event and website settings updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const togglePublish = async (req, res, next) => {
  try {
    const { publish } = req.body;
    const shouldPublish = Boolean(publish);

    const updated = await prisma.tenant.update({
      where: { id: req.params.tenantId },
      data: {
        isPublished: shouldPublish,
        status: shouldPublish ? 'PUBLISHED' : 'DRAFT',
        publishedAt: shouldPublish ? new Date() : null
      }
    });

    const statusMessage = shouldPublish
      ? 'Website has been published! It is now publicly accessible.'
      : 'Website has been unpublished and moved to draft mode.';

    return ApiResponse.success(res, statusMessage, updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.params;

    // Resolve tenant if not already attached by middleware
    const tenant = req.tenant || await prisma.tenant.findUnique({
      where: { id: tenantId }
    });

    if (!tenant) {
      return ApiResponse.error(res, 'Website not found', 404);
    }

    // Authorization: Only the website owner or platform SUPER_ADMIN can delete the website
    const isOwner = tenant.ownerUserId === req.user.id;
    const isSuperAdmin = req.user.role === 'SUPER_ADMIN';

    if (!isOwner && !isSuperAdmin) {
      return ApiResponse.error(res, 'Access denied: Only the website owner can delete this website', 403);
    }

    // Clean up uploaded media in Cloudinary if any were registered
    try {
      const mediaFiles = await prisma.media.findMany({
        where: { tenantId },
        select: { publicId: true }
      });
      if (cloudinary && cloudinary.uploader && mediaFiles.length > 0) {
        for (const file of mediaFiles) {
          if (file.publicId) {
            await cloudinary.uploader.destroy(file.publicId).catch(() => {});
          }
        }
      }
    } catch (mediaErr) {
      console.warn('[Tenant Delete] Non-blocking media cleanup warning:', mediaErr?.message);
    }

    // Delete tenant and cascade all associated data
    await prisma.tenant.delete({
      where: { id: tenantId }
    });

    return ApiResponse.success(res, 'Website and associated data deleted successfully');
  } catch (error) {
    next(error);
  }
};
