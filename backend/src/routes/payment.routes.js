// Payment routes — mounted under /api/tenants/:tenantId
import express from 'express';
import {
  getTenantPayments,
  getTenantPaymentStats,
  getTenantPaymentById,
  getTicketTiers,
  createTicketTier,
  updateTicketTier,
  deleteTicketTier,
} from '../controllers/payment.controller.js';

const router = express.Router({ mergeParams: true });

// Ticket tiers (organizer manages these)
router.get('/ticket-tiers', getTicketTiers);
router.post('/ticket-tiers', createTicketTier);
router.put('/ticket-tiers/:tierId', updateTicketTier);
router.delete('/ticket-tiers/:tierId', deleteTicketTier);

// Payments
router.get('/stats', getTenantPaymentStats);
router.get('/', getTenantPayments);
router.get('/:paymentId', getTenantPaymentById);

export default router;
