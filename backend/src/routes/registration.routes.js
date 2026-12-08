import express from 'express';
import {
  getRegistrations,
  checkInAttendee,
  updateRegistrationStatus,
  exportRegistrationsCsv,
  deleteRegistration
} from '../controllers/registration.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getRegistrations);
router.get('/export', exportRegistrationsCsv);
router.patch('/:registrationId/check-in', checkInAttendee);
router.put('/:registrationId', updateRegistrationStatus);
router.delete('/:registrationId', deleteRegistration);

export default router;
