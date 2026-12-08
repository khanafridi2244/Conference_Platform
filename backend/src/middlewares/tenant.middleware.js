import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const resolveTenant = async (req, res, next) => {
  try {
    const tenantIdentifier =
      req.params.tenantId ||
      req.params.slug ||
      req.headers['x-tenant-id'] ||
      req.headers['x-tenant-slug'] ||
      req.query.tenantId ||
      req.query.slug;

    if (!tenantIdentifier) {
      return ApiResponse.error(res, 'Tenant identifier is missing in request', 400);
    }

    const tenant = await prisma.tenant.findFirst({
      where: {
        OR: [
          { id: tenantIdentifier },
          { slug: tenantIdentifier },
          { domain: tenantIdentifier }
        ]
      },
      include: {
        event: true,
        themeConfig: true
      }
    });

    if (!tenant) {
      return ApiResponse.error(res, 'Requested website or tenant does not exist', 404);
    }

    req.tenant = tenant;
    next();
  } catch (error) {
    return ApiResponse.error(res, 'Tenant resolution failed', 500, error.message);
  }
};

export const verifyTenantOwnership = async (req, res, next) => {
  try {
    if (!req.user) {
      return ApiResponse.error(res, 'Authentication required', 401);
    }

    // Platform Super Admin can manage any tenant
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    const tenantId = req.tenant?.id || req.params.tenantId || req.body?.tenantId;
    if (!tenantId) {
      return ApiResponse.error(res, 'Tenant context missing', 400);
    }

    const tenant = req.tenant && req.tenant.id === tenantId
      ? req.tenant
      : await prisma.tenant.findUnique({
          where: { id: tenantId },
          include: { members: true }
        });

    if (!tenant) {
      return ApiResponse.error(res, 'Tenant not found', 404);
    }

    const isOwner = tenant.ownerUserId === req.user.id;
    const isMember = tenant.members?.some(m => m.userId === req.user.id && (m.role === 'ADMIN' || m.role === 'STAFF'));

    if (!isOwner && !isMember) {
      return ApiResponse.error(res, 'Access denied: You do not have permissions for this event website', 403);
    }

    req.tenant = tenant;
    next();
  } catch (error) {
    return ApiResponse.error(res, 'Authorization check failed', 500, error.message);
  }
};

export const requirePublishedTenant = (req, res, next) => {
  if (!req.tenant) {
    return ApiResponse.error(res, 'Tenant not resolved', 404);
  }

  if (req.tenant.status === 'SUSPENDED') {
    return ApiResponse.error(res, 'This website has been temporarily suspended', 403);
  }

  // If published, public can access
  if (req.tenant.isPublished) {
    return next();
  }

  // If in draft, only authenticated owner or superadmin can preview
  if (req.user && (req.user.role === 'SUPER_ADMIN' || req.tenant.ownerUserId === req.user.id)) {
    return next();
  }

  return ApiResponse.error(res, 'This event website is not published yet', 404);
};
