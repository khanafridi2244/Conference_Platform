import express from 'express';
import {
  getSessions,
  createSession,
  updateSession,
  deleteSession
} from '../controllers/session.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getSessions);
router.post('/', createSession);
router.put('/:sessionId', updateSession);
router.delete('/:sessionId', deleteSession);

export default router;
