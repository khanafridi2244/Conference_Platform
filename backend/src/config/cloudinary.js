import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { ENV } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOAD_ROOT = path.resolve(__dirname, '../../uploads');

export const isCloudinaryConfigured = () => {
  return Boolean(
    ENV.CLOUDINARY_CLOUD_NAME &&
    ENV.CLOUDINARY_API_KEY &&
    ENV.CLOUDINARY_API_SECRET &&
    !ENV.CLOUDINARY_CLOUD_NAME.startsWith('your_')
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
    api_key: ENV.CLOUDINARY_API_KEY,
    api_secret: ENV.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Upload an image buffer or path to Cloudinary (or local /uploads fallback when Cloudinary keys are not yet configured)
 * Never stores Base64 in the database.
 */
export const uploadToCloudinary = async (fileBufferOrPath, options = {}) => {
  const folder = options.folder || 'conference-platform';

  if (isCloudinaryConfigured()) {
    if (Buffer.isBuffer(fileBufferOrPath)) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: options.transformation || [{ quality: 'auto', fetch_format: 'auto' }],
            ...options,
          },
          (error, result) => {
            if (error) return reject(error);
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              public_id: result.public_id,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes,
              storageProvider: 'cloudinary',
            });
          }
        );
        uploadStream.end(fileBufferOrPath);
      });
    }

    const result = await cloudinary.uploader.upload(fileBufferOrPath, {
      folder,
      resource_type: 'image',
      ...options,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
      storageProvider: 'cloudinary',
    };
  }

  // Local disk storage fallback when Cloudinary env vars are not configured in development
  if (Buffer.isBuffer(fileBufferOrPath)) {
    const ext = options.ext || 'jpg';
    const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '');
    const targetDir = path.join(LOCAL_UPLOAD_ROOT, safeFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const fullPath = path.join(targetDir, filename);
    fs.writeFileSync(fullPath, fileBufferOrPath);
    const relativeUrl = `/uploads/${safeFolder}/${filename}`;
    const publicId = `local:${safeFolder}/${filename}`;
    return {
      url: relativeUrl,
      publicId,
      public_id: publicId,
      width: null,
      height: null,
      format: ext,
      bytes: fileBufferOrPath.length,
      storageProvider: 'local',
    };
  }

  return {
    url: typeof fileBufferOrPath === 'string' ? fileBufferOrPath : '/images/placeholder.jpg',
    publicId: `local:${Date.now()}`,
    public_id: `local:${Date.now()}`,
    storageProvider: 'local',
  };
};

/**
 * Delete an image from Cloudinary (or local /uploads fallback)
 */
export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || publicId === 'mock_id') return { result: 'skipped' };

  if (publicId.startsWith('local:')) {
    const relPath = publicId.replace(/^local:/, '');
    const fullPath = path.join(LOCAL_UPLOAD_ROOT, relPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    return { result: 'ok' };
  }

  if (!isCloudinaryConfigured()) {
    return { result: 'skipped_unconfigured' };
  }

  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
};

/**
 * Replace an existing image: upload new first, then delete old
 */
export const replaceInCloudinary = async (oldPublicId, newBufferOrPath, options = {}) => {
  const uploaded = await uploadToCloudinary(newBufferOrPath, options);
  if (oldPublicId && oldPublicId !== uploaded.publicId) {
    await deleteFromCloudinary(oldPublicId).catch((err) => {
      console.warn('[Cloudinary] Failed to delete replaced image:', oldPublicId, err.message);
    });
  }
  return uploaded;
};

export { cloudinary };
export default cloudinary;
