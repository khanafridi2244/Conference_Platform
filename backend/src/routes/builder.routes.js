import express from 'express';
import { getThemeConfig, updateThemeConfig } from '../controllers/builder.controller.js';

const router = express.Router({ mergeParams: true });

router.get('/', getThemeConfig);
router.put('/', updateThemeConfig);

export default router;
