import path from 'path';
import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  replaceInCloudinary,
} from '../config/cloudinary.js';

const getExtension = (originalname = '', mimetype = '') => {
  const fromName = path.extname(originalname).replace('.', '').toLowerCase();
  if (['jpg', 'jpeg', 'png', 'webp'].includes(fromName)) return fromName;
  if (mimetype.includes('png')) return 'png';
  if (mimetype.includes('webp')) return 'webp';
  return 'jpg';
};

/**
 * Upload or replace a single image for a tenant website
 * POST /api/tenants/:tenantId/media/upload
 */
export const uploadSingleTenantMedia = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { context = 'GENERAL', oldPublicId, altText } = req.body;

    if (!req.file) {
      return ApiResponse.error(res, 'No image file provided. Please select a JPG, PNG, or WebP image.', 400);
    }

    const cleanContext = String(context || 'GENERAL').toUpperCase();
    const folder = `conference-platform/tenants/${tenantId}/${cleanContext.toLowerCase()}`;
    const ext = getExtension(req.file.originalname, req.file.mimetype);

    const uploaded = oldPublicId
      ? await replaceInCloudinary(oldPublicId, req.file.buffer, { folder, ext })
      : await uploadToCloudinary(req.file.buffer, { folder, ext });

    // If replacing an existing Media record, update it instead of creating duplicates
    let mediaRecord = null;
    if (oldPublicId) {
      const existingMedia = await prisma.media.findFirst({
        where: { tenantId, storageKey: oldPublicId },
      });
      if (existingMedia) {
        mediaRecord = await prisma.media.update({
          where: { id: existingMedia.id },
          data: {
            filename: req.file.originalname,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
            url: uploaded.url,
            storageKey: uploaded.publicId,
            storageProvider: uploaded.storageProvider || 'cloudinary',
            width: uploaded.width || null,
            height: uploaded.height || null,
            context: cleanContext,
            altText: altText || existingMedia.altText,
          },
        });
      }
    }

    if (!mediaRecord) {
      mediaRecord = await prisma.media.create({
        data: {
          tenantId,
          uploadedById: req.user?.id || null,
          filename: req.file.originalname,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          size: req.file.size,
          url: uploaded.url,
          type: 'IMAGE',
          context: cleanContext,
          altText: altText || null,
          width: uploaded.width || null,
          height: uploaded.height || null,
          storageKey: uploaded.publicId,
          storageProvider: uploaded.storageProvider || 'cloudinary',
        },
      });
    }

    return ApiResponse.created(res, 'Image uploaded successfully', {
      url: uploaded.url,
      publicId: uploaded.publicId,
      storageProvider: uploaded.storageProvider,
      media: mediaRecord,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload multiple images (e.g. gallery) for a tenant website
 * POST /api/tenants/:tenantId/media/upload-multiple
 */
export const uploadMultipleTenantMedia = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { context = 'GALLERY' } = req.body;

    if (!req.files || req.files.length === 0) {
      return ApiResponse.error(res, 'No image files provided.', 400);
    }

    const cleanContext = String(context || 'GALLERY').toUpperCase();
    const folder = `conference-platform/tenants/${tenantId}/${cleanContext.toLowerCase()}`;

    const results = await Promise.all(
      req.files.map(async (file) => {
        const ext = getExtension(file.originalname, file.mimetype);
        const uploaded = await uploadToCloudinary(file.buffer, { folder, ext });
        const media = await prisma.media.create({
          data: {
            tenantId,
            uploadedById: req.user?.id || null,
            filename: file.originalname,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            url: uploaded.url,
            type: 'IMAGE',
            context: cleanContext,
            width: uploaded.width || null,
            height: uploaded.height || null,
            storageKey: uploaded.publicId,
            storageProvider: uploaded.storageProvider || 'cloudinary',
          },
        });
        return {
          url: uploaded.url,
          publicId: uploaded.publicId,
          media,
        };
      })
    );

    return ApiResponse.created(res, `${results.length} image(s) uploaded successfully`, results);
  } catch (error) {
    next(error);
  }
};

/**
 * List stored media for a tenant
 * GET /api/tenants/:tenantId/media
 */
export const getTenantMedia = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { context } = req.query;

    const where = { tenantId };
    if (context && context !== 'ALL') {
      where.context = String(context).toUpperCase();
    }

    const media = await prisma.media.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return ApiResponse.success(res, 'Media assets retrieved', media);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a media record by ID and remove it from Cloudinary
 * DELETE /api/tenants/:tenantId/media/:mediaId
 */
export const deleteTenantMedia = async (req, res, next) => {
  try {
    const { tenantId, mediaId } = req.params;

    const media = await prisma.media.findFirst({
      where: { id: mediaId, tenantId },
    });

    if (!media) {
      return ApiResponse.error(res, 'Media asset not found', 404);
    }

    if (media.storageKey) {
      await deleteFromCloudinary(media.storageKey).catch((e) =>
        console.warn('[Cloudinary Delete Warning]', e.message)
      );
    }

    await prisma.media.delete({ where: { id: media.id } });

    return ApiResponse.success(res, 'Media asset deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an image by its Cloudinary publicId (scoped strictly to the tenant)
 * DELETE /api/tenants/:tenantId/media/by-public-id
 */
export const deleteTenantMediaByPublicId = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const publicId = req.body?.publicId || req.query?.publicId;

    if (!publicId) {
      return ApiResponse.error(res, 'publicId is required', 400);
    }

    // Verify ownership: ensure publicId belongs to this tenant (via Media table or tenant folder prefix)
    const media = await prisma.media.findFirst({
      where: { tenantId, storageKey: publicId },
    });

    const belongsToTenantFolder =
      publicId.includes(`tenants/${tenantId}/`) || Boolean(media);

    if (!belongsToTenantFolder) {
      return ApiResponse.error(res, 'Unauthorized: image does not belong to this website', 403);
    }

    await deleteFromCloudinary(publicId).catch((e) =>
      console.warn('[Cloudinary Delete Warning]', e.message)
    );

    if (media) {
      await prisma.media.delete({ where: { id: media.id } });
    }

    return ApiResponse.success(res, 'Image deleted from storage successfully');
  } catch (error) {
    next(error);
  }
};
