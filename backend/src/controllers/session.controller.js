import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getSessions = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const sessions = await prisma.session.findMany({
      where: { tenantId },
      orderBy: { startAt: 'asc' }
    });
    return ApiResponse.success(res, 'Sessions retrieved', sessions);
  } catch (error) {
    next(error);
  }
};

export const createSession = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { title, description, track = 'Main Stage', startAt, endAt, room, streamUrl, speakerIds } = req.body;

    if (!title || !startAt || !endAt) {
      return ApiResponse.error(res, 'Title, start time, and end time are required', 400);
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { event: true }
    });

    if (!tenant || !tenant.event) {
      return ApiResponse.error(res, 'Event not found for this tenant', 404);
    }

    const session = await prisma.session.create({
      data: {
        tenantId,
        eventId: tenant.event.id,
        title: title.trim(),
        description: description?.trim() || null,
        track: track?.trim() || 'Main Stage',
        startAt: new Date(startAt),
        endAt: new Date(endAt),
        room: room?.trim() || null,
        streamUrl: streamUrl?.trim() || null,
        speakerIds: speakerIds ? (Array.isArray(speakerIds) ? speakerIds.join(',') : speakerIds) : null
      }
    });

    return ApiResponse.created(res, 'Agenda session created', session);
  } catch (error) {
    next(error);
  }
};

export const updateSession = async (req, res, next) => {
  try {
    const { tenantId, sessionId } = req.params;
    const { title, description, track, startAt, endAt, room, streamUrl, speakerIds } = req.body;

    const existing = await prisma.session.findFirst({ where: { id: sessionId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Session not found', 404);

    const updated = await prisma.session.update({
      where: { id: sessionId },
      data: {
        ...(title && { title: title.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(track && { track: track.trim() }),
        ...(startAt && { startAt: new Date(startAt) }),
        ...(endAt && { endAt: new Date(endAt) }),
        ...(room !== undefined && { room: room?.trim() || null }),
        ...(streamUrl !== undefined && { streamUrl: streamUrl?.trim() || null }),
        ...(speakerIds !== undefined && {
          speakerIds: Array.isArray(speakerIds) ? speakerIds.join(',') : speakerIds
        })
      }
    });

    return ApiResponse.success(res, 'Session updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteSession = async (req, res, next) => {
  try {
    const { tenantId, sessionId } = req.params;
    const existing = await prisma.session.findFirst({ where: { id: sessionId, tenantId } });
    if (!existing) return ApiResponse.error(res, 'Session not found', 404);
    await prisma.session.delete({
      where: { id: sessionId }
    });
    return ApiResponse.success(res, 'Session deleted successfully');
  } catch (error) {
    next(error);
  }
};
