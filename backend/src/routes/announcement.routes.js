import express from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcement.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getAnnouncements);
router.post('/', createAnnouncement);
router.put('/:announcementId', updateAnnouncement);
router.delete('/:announcementId', deleteAnnouncement);

export default router;
