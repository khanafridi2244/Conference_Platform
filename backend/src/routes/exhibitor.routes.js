import express from 'express';
import {
  getExhibitors,
  getExhibitorById,
  createExhibitor,
  updateExhibitor,
  deleteExhibitor,
  updateExhibitorStatus,
} from '../controllers/exhibitor.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getExhibitors);
router.post('/', createExhibitor);
router.get('/:exhibitorId', getExhibitorById);
router.put('/:exhibitorId', updateExhibitor);
router.patch('/:exhibitorId', updateExhibitor);
router.delete('/:exhibitorId', deleteExhibitor);
router.put('/:exhibitorId/status', updateExhibitorStatus);
router.patch('/:exhibitorId/status', updateExhibitorStatus);

export default router;
