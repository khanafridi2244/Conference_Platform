import express from 'express';
import {
  uploadSingleTenantMedia,
  uploadMultipleTenantMedia,
  getTenantMedia,
  deleteTenantMedia,
  deleteTenantMediaByPublicId,
} from '../controllers/media.controller.js';
import { uploadSingleImage, uploadMultipleImages } from '../middlewares/upload.middleware.js';

const router = express.Router({ mergeParams: true });

router.get('/', getTenantMedia);
router.post('/upload', uploadSingleImage, uploadSingleTenantMedia);
router.post('/upload-multiple', uploadMultipleImages, uploadMultipleTenantMedia);
router.delete('/by-public-id', deleteTenantMediaByPublicId);
router.delete('/:mediaId', deleteTenantMedia);

export default router;
