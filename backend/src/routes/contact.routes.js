import express from 'express';
import {
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage
} from '../controllers/contact.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getContactMessages);
router.patch('/:messageId/status', updateContactMessageStatus);
router.put('/:messageId/status', updateContactMessageStatus);
router.delete('/:messageId', deleteContactMessage);

export default router;
