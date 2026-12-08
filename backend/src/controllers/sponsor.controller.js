import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

export const getSponsors = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const sponsors = await prisma.sponsor.findMany({
      where: { tenantId },
      orderBy: { order: 'asc' }
    });
    return ApiResponse.success(res, 'Sponsors retrieved', sponsors);
  } catch (error) {
    next(error);
  }
};

export const createSponsor = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { name, tier = 'SILVER', logoUrl, logoPublicId, websiteUrl, order = 0 } = req.body;

    if (!name) {
      return ApiResponse.error(res, 'Sponsor name is required', 400);
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { event: true }
    });

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this tenant', 404);
    }

    const sponsor = await prisma.sponsor.create({
      data: {
        tenantId,
        eventId: tenant.event.id,
        name: name.trim(),
        tier: tier.toUpperCase(),
        logoUrl: logoUrl?.trim() || null,
        logoPublicId: logoPublicId?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
        order: Number(order) || 0
      }
    });

    return ApiResponse.created(res, 'Sponsor added successfully', sponsor);
  } catch (error) {
    next(error);
  }
};

export const updateSponsor = async (req, res, next) => {
  try {
    const { tenantId, sponsorId } = req.params;
    const { name, tier, logoUrl, logoPublicId, websiteUrl, order } = req.body;

    const existing = await prisma.sponsor.findFirst({ where: { id: sponsorId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Sponsor not found', 404);

    const updated = await prisma.sponsor.update({
      where: { id: sponsorId },
      data: {
        ...(name && { name: name.trim() }),
        ...(tier && { tier: tier.toUpperCase() }),
        ...(logoUrl !== undefined && { logoUrl: logoUrl?.trim() || null }),
        ...(logoPublicId !== undefined && { logoPublicId: logoPublicId?.trim() || null }),
        ...(websiteUrl !== undefined && { websiteUrl: websiteUrl?.trim() || null }),
        ...(order !== undefined && { order: Number(order) })
      }
    });

    return ApiResponse.success(res, 'Sponsor updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteSponsor = async (req, res, next) => {
  try {
    const { tenantId, sponsorId } = req.params;
    const existing = await prisma.sponsor.findFirst({ where: { id: sponsorId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Sponsor not found', 404);
    if (existing?.logoPublicId) {
      await deleteFromCloudinary(existing.logoPublicId).catch(() => {});
    }
    await prisma.sponsor.delete({
      where: { id: sponsorId }
    });
    return ApiResponse.success(res, 'Sponsor removed successfully');
  } catch (error) {
    next(error);
  }
};
