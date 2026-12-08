import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getAnnouncements = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const announcements = await prisma.announcement.findMany({
      where: { tenantId },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }]
    });

    return ApiResponse.success(res, 'Announcements retrieved', announcements);
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { title, content, isPinned = false } = req.body;

    if (!title || !content) {
      return ApiResponse.error(res, 'Title and content are required', 400);
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { event: true }
    });

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this tenant', 404);
    }

    const announcement = await prisma.announcement.create({
      data: {
        tenantId,
        eventId: tenant.event.id,
        title: title.trim(),
        content: content.trim(),
        isPinned: Boolean(isPinned),
        publishedAt: new Date()
      }
    });

    return ApiResponse.created(res, 'Announcement published successfully', announcement);
  } catch (error) {
    next(error);
  }
};

export const updateAnnouncement = async (req, res, next) => {
  try {
    const { tenantId, announcementId } = req.params;
    const { title, content, isPinned } = req.body;

    const existing = await prisma.announcement.findFirst({ where: { id: announcementId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Announcement not found', 404);

    const updated = await prisma.announcement.update({
      where: { id: announcementId },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(content !== undefined && { content: content.trim() }),
        ...(isPinned !== undefined && { isPinned: Boolean(isPinned) })
      }
    });

    return ApiResponse.success(res, 'Announcement updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAnnouncement = async (req, res, next) => {
  try {
    const { tenantId, announcementId } = req.params;
    const existing = await prisma.announcement.findFirst({ where: { id: announcementId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Announcement not found', 404);
    await prisma.announcement.delete({
      where: { id: announcementId }
    });

    return ApiResponse.success(res, 'Announcement deleted successfully');
  } catch (error) {
    next(error);
  }
};
