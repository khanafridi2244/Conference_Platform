import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getMyRegistrations = async (req, res, next) => {
  try {
    const userEmail = req.user.email.toLowerCase().trim();
    const userId = req.user.id;

    const registrations = await prisma.registration.findMany({
      where: {
        OR: [
          { attendeeId: userId },
          { attendeeEmail: userEmail },
        ],
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            tagline: true,
            startAt: true,
            endAt: true,
            timezone: true,
            venueName: true,
            venueAddress: true,
            isOnline: true,
            streamUrl: true,
            status: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            themeConfig: {
              select: {
                primaryColor: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return ApiResponse.success(res, 'Attendee registrations retrieved', registrations);
  } catch (error) {
    next(error);
  }
};

export const getMyTicket = async (req, res, next) => {
  try {
    const { ticketCode } = req.params;
    const userEmail = req.user.email.toLowerCase().trim();
    const userId = req.user.id;

    const registration = await prisma.registration.findFirst({
      where: {
        ticketCode,
        OR: [
          { attendeeId: userId },
          { attendeeEmail: userEmail },
        ],
      },
      include: {
        event: true,
        tenant: {
          include: {
            themeConfig: true,
          },
        },
      },
    });

    if (!registration) {
      return ApiResponse.error(res, 'Ticket not found or you are not authorized to view this ticket', 404);
    }

    return ApiResponse.success(res, 'Ticket pass retrieved', registration);
  } catch (error) {
    next(error);
  }
};

export default {
  getMyRegistrations,
  getMyTicket,
};
