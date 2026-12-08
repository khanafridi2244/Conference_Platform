import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getRegistrations = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { search, status, checkedIn } = req.query;

    const where = { tenantId };

    if (status) {
      where.status = status;
    }

    if (checkedIn !== undefined) {
      where.checkedIn = checkedIn === 'true';
    }

    if (search) {
      where.OR = [
        { attendeeName: { contains: search } },
        { attendeeEmail: { contains: search } },
        { ticketCode: { contains: search } },
        { attendeeOrg: { contains: search } }
      ];
    }

    const registrations = await prisma.registration.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    const total = registrations.length;
    const checkedInCount = registrations.filter(r => r.checkedIn).length;

    return ApiResponse.success(res, 'Registrations retrieved', {
      registrations,
      stats: {
        total,
        checkedIn: checkedInCount,
        pendingCheckIn: total - checkedInCount
      }
    });
  } catch (error) {
    next(error);
  }
};

export const checkInAttendee = async (req, res, next) => {
  try {
    const { tenantId, registrationId } = req.params;
    const { checkedIn = true } = req.body;

    const registration = await prisma.registration.findFirst({
      where: { id: registrationId, tenantId }
    });

    if (!registration) {
      return ApiResponse.error(res, 'Registration not found', 404);
    }

    const updated = await prisma.registration.update({
      where: { id: registrationId },
      data: {
        checkedIn: Boolean(checkedIn),
        checkedInAt: checkedIn ? new Date() : null
      }
    });

    return ApiResponse.success(res, checkedIn ? 'Attendee checked in successfully' : 'Check-in undone', updated);
  } catch (error) {
    next(error);
  }
};

export const updateRegistrationStatus = async (req, res, next) => {
  try {
    const { tenantId, registrationId } = req.params;
    const { status, ticketType } = req.body;

    const existing = await prisma.registration.findFirst({
      where: { id: registrationId, tenantId }
    });
    if (!existing) {
      return ApiResponse.error(res, 'Registration not found', 404);
    }

    const updated = await prisma.registration.update({
      where: { id: registrationId },
      data: {
        ...(status && { status }),
        ...(ticketType && { ticketType })
      }
    });

    return ApiResponse.success(res, 'Registration updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const exportRegistrationsCsv = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const registrations = await prisma.registration.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' }
    });

    const headers = ['Ticket Code', 'Name', 'Email', 'Organization', 'Ticket Type', 'Status', 'Checked In', 'Registered At'];
    const rows = registrations.map(r => [
      `"${r.ticketCode}"`,
      `"${r.attendeeName.replace(/"/g, '""')}"`,
      `"${r.attendeeEmail}"`,
      `"${(r.attendeeOrg || '').replace(/"/g, '""')}"`,
      `"${r.ticketType}"`,
      `"${r.status}"`,
      `"${r.checkedIn ? 'Yes' : 'No'}"`,
      `"${new Date(r.createdAt).toISOString()}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=attendees_${tenantId}_${Date.now()}.csv`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

export const deleteRegistration = async (req, res, next) => {
  try {
    const { tenantId, registrationId } = req.params;
    const existing = await prisma.registration.findFirst({
      where: { id: registrationId, tenantId }
    });
    if (!existing) {
      return ApiResponse.error(res, 'Registration not found', 404);
    }
    await prisma.registration.delete({
      where: { id: registrationId }
    });

    return ApiResponse.success(res, 'Registration deleted successfully');
  } catch (error) {
    next(error);
  }
};
