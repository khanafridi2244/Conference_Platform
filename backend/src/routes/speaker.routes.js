import express from 'express';
import {
  getSpeakers,
  createSpeaker,
  updateSpeaker,
  deleteSpeaker
} from '../controllers/speaker.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getSpeakers);
router.post('/', createSpeaker);
router.put('/:speakerId', updateSpeaker);
router.delete('/:speakerId', deleteSpeaker);

export default router;
