import { ApiResponse } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    const fields = err.meta?.target || 'field';
    return ApiResponse.error(res, `A record with this ${fields} already exists`, 409);
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    return ApiResponse.error(res, 'Requested record was not found', 404);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An internal server error occurred';

  return ApiResponse.error(res, message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : null);
};

export const notFoundHandler = (req, res) => {
  return ApiResponse.error(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
};
