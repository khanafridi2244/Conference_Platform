import express from 'express';
import {
  getSponsors,
  createSponsor,
  updateSponsor,
  deleteSponsor
} from '../controllers/sponsor.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getSponsors);
router.post('/', createSponsor);
router.put('/:sponsorId', updateSponsor);
router.delete('/:sponsorId', deleteSponsor);

export default router;
