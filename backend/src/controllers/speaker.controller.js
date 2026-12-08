import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

export const getSpeakers = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const speakers = await prisma.speaker.findMany({
      where: { tenantId },
      orderBy: { order: 'asc' }
    });
    return ApiResponse.success(res, 'Speakers retrieved', speakers);
  } catch (error) {
    next(error);
  }
};

export const createSpeaker = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { name, roleTitle, company, bio, avatarUrl, avatarPublicId, twitter, linkedin, isFeatured = false, order = 0 } = req.body;

    if (!name || !roleTitle) {
      return ApiResponse.error(res, 'Speaker name and role title are required', 400);
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { event: true }
    });

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this tenant', 404);
    }

    const speaker = await prisma.speaker.create({
      data: {
        tenantId,
        eventId: tenant.event.id,
        name: name.trim(),
        roleTitle: roleTitle.trim(),
        company: company?.trim() || null,
        bio: bio?.trim() || null,
        avatarUrl: avatarUrl?.trim() || null,
        avatarPublicId: avatarPublicId?.trim() || null,
        twitter: twitter?.trim() || null,
        linkedin: linkedin?.trim() || null,
        isFeatured: Boolean(isFeatured),
        order: Number(order) || 0
      }
    });

    return ApiResponse.created(res, 'Speaker added successfully', speaker);
  } catch (error) {
    next(error);
  }
};

export const updateSpeaker = async (req, res, next) => {
  try {
    const { tenantId, speakerId } = req.params;
    const { name, roleTitle, company, bio, avatarUrl, avatarPublicId, twitter, linkedin, isFeatured, order } = req.body;

    const existing = await prisma.speaker.findFirst({ where: { id: speakerId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Speaker not found', 404);

    const updated = await prisma.speaker.update({
      where: { id: speakerId },
      data: {
        ...(name && { name: name.trim() }),
        ...(roleTitle && { roleTitle: roleTitle.trim() }),
        ...(company !== undefined && { company: company?.trim() || null }),
        ...(bio !== undefined && { bio: bio?.trim() || null }),
        ...(avatarUrl !== undefined && { avatarUrl: avatarUrl?.trim() || null }),
        ...(avatarPublicId !== undefined && { avatarPublicId: avatarPublicId?.trim() || null }),
        ...(twitter !== undefined && { twitter: twitter?.trim() || null }),
        ...(linkedin !== undefined && { linkedin: linkedin?.trim() || null }),
        ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        ...(order !== undefined && { order: Number(order) })
      }
    });

    return ApiResponse.success(res, 'Speaker updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteSpeaker = async (req, res, next) => {
  try {
    const { tenantId, speakerId } = req.params;
    const existing = await prisma.speaker.findFirst({ where: { id: speakerId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Speaker not found', 404);
    if (existing?.avatarPublicId) {
      await deleteFromCloudinary(existing.avatarPublicId).catch(() => {});
    }
    await prisma.speaker.delete({
      where: { id: speakerId }
    });
    return ApiResponse.success(res, 'Speaker removed successfully');
  } catch (error) {
    next(error);
  }
};
