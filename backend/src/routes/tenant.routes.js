import express from 'express';
import {
  getMyTenants,
  createTenant,
  getTenantDetails,
  updateTenant,
  togglePublish,
  deleteTenant
} from '../controllers/tenant.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { verifyTenantOwnership } from '../middlewares/tenant.middleware.js';

import builderRoutes from './builder.routes.js';
import speakerRoutes from './speaker.routes.js';
import sessionRoutes from './session.routes.js';
import sponsorRoutes from './sponsor.routes.js';
import registrationRoutes from './registration.routes.js';
import announcementRoutes from './announcement.routes.js';
import contactRoutes from './contact.routes.js';
import subscriberRoutes from './subscriber.routes.js';
import exhibitorRoutes from './exhibitor.routes.js';
import mediaRoutes from './media.routes.js';
import paymentRoutes from './payment.routes.js';

const router = express.Router();

router.use(authenticate);

// Tenant-level CRUD
router.get('/', getMyTenants);
router.post('/', createTenant);
router.get('/:tenantId', verifyTenantOwnership, getTenantDetails);
router.put('/:tenantId', verifyTenantOwnership, updateTenant);
router.patch('/:tenantId/publish', verifyTenantOwnership, togglePublish);
router.delete('/:tenantId', verifyTenantOwnership, deleteTenant);

// Nested sub-resources scoped to tenant
router.use('/:tenantId/builder', verifyTenantOwnership, builderRoutes);
router.use('/:tenantId/speakers', verifyTenantOwnership, speakerRoutes);
router.use('/:tenantId/sessions', verifyTenantOwnership, sessionRoutes);
router.use('/:tenantId/sponsors', verifyTenantOwnership, sponsorRoutes);
router.use('/:tenantId/registrations', verifyTenantOwnership, registrationRoutes);
router.use('/:tenantId/announcements', verifyTenantOwnership, announcementRoutes);
router.use('/:tenantId/contacts', verifyTenantOwnership, contactRoutes);
router.use('/:tenantId/subscribers', verifyTenantOwnership, subscriberRoutes);
router.use('/:tenantId/exhibitors', verifyTenantOwnership, exhibitorRoutes);
router.use('/:tenantId/media', verifyTenantOwnership, mediaRoutes);
router.use('/:tenantId/payments', verifyTenantOwnership, paymentRoutes);

export default router;
