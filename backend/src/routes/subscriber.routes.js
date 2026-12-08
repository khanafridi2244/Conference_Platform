import express from 'express';
import {
  getSubscribers,
  updateSubscriberStatus,
  deleteSubscriber,
  exportSubscribersCsv
} from '../controllers/subscriber.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getSubscribers);
router.get('/export', exportSubscribersCsv);
router.get('/export/csv', exportSubscribersCsv);
router.patch('/:subscriberId/status', updateSubscriberStatus);
router.put('/:subscriberId/status', updateSubscriberStatus);
router.delete('/:subscriberId', deleteSubscriber);

export default router;
