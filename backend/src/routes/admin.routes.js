import express from 'express';
import {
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
} from '../controllers/admin.controller.js';
import { getAdminPayments, getAdminPaymentStats } from '../controllers/payment.controller.js';
import { authenticate, requireSuperAdmin } from '../middlewares/auth.middleware.js';
import { subscribeAdminClient } from '../utils/adminEvents.js';

const router = express.Router();

// Strict security: all administration routes require authentication AND SUPER_ADMIN role
router.use(authenticate, requireSuperAdmin);

// 0. Real-Time SSE Activity Stream
router.get('/events/stream', subscribeAdminClient);

// 1. Dashboard Overview
router.get('/overview', getDashboardOverview);
router.get('/stats', getDashboardOverview); // alias for backward-compatibility

// 2. Organizer Management
router.get('/organizers', listOrganizers);
router.get('/users', listOrganizers); // alias for backward-compatibility
router.get('/organizers/:organizerId', getOrganizerDetails);
router.get('/users/:organizerId', getOrganizerDetails); // alias
router.patch('/organizers/:organizerId/status', updateOrganizerStatus);
router.patch('/users/:organizerId/status', updateOrganizerStatus); // alias

// 3. Website Moderation & Management
router.get('/websites', listWebsites);
router.get('/tenants', listWebsites); // alias
router.get('/websites/:tenantId', getWebsiteDetails);
router.get('/tenants/:tenantId', getWebsiteDetails); // alias
router.patch('/websites/:tenantId/status', updateWebsiteStatus);
router.patch('/tenants/:tenantId/status', updateWebsiteStatus); // alias

// 4. Template Management
router.get('/templates', listTemplates);
router.post('/templates', createTemplate);
router.put('/templates/:templateId', updateTemplate);
router.delete('/templates/:templateId', deleteTemplate);

// 5. Platform Settings & Policies
router.get('/settings', getPlatformSettings);
router.put('/settings/:key', updatePlatformSetting);

// 6. Reports & Analytics
router.get('/reports', getReports);
router.get('/reports/export', exportReportCsv);

// 7. Notification Center
router.get('/notifications', listNotifications);
router.patch('/notifications/:notificationId/read', markNotificationRead);

// 8. Audit Logs
router.get('/audit-logs', getAuditLogs);

// 9. Payment Monitoring (Super Admin)
router.get('/payments/stats', getAdminPaymentStats);
router.get('/payments', getAdminPayments);

export default router;
