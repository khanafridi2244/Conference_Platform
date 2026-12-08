import multer from 'multer';
import { ApiResponse } from '../utils/apiResponse.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    const err = new Error('Invalid file type. Only JPG, JPEG, PNG, and WebP images are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

const uploader = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10,
  },
  fileFilter,
});

/**
 * Middleware wrapper to handle Multer errors cleanly as JSON 400 responses
 */
const handleMulter = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return ApiResponse.error(res, 'Image file size exceeds the 5 MB maximum limit.', 400);
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return ApiResponse.error(res, 'Unexpected file field or too many files uploaded.', 400);
      }
      return ApiResponse.error(res, err.message || 'File upload failed.', 400);
    }
    return ApiResponse.error(res, err.message || 'Invalid image file.', err.statusCode || 400);
  });
};

export const uploadSingleImage = handleMulter(uploader.single('image'));
export const uploadMultipleImages = handleMulter(uploader.array('images', 10));
