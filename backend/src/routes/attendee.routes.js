import express from 'express';
import { getMyRegistrations, getMyTicket } from '../controllers/attendee.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Protected attendee endpoints
router.use(authenticate);

router.get('/registrations', getMyRegistrations);
router.get('/tickets/:ticketCode', getMyTicket);

export default router;
