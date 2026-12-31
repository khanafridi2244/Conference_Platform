import { verifyToken } from '../utils/jwt.js';
import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.query && typeof req.query.token === 'string' && req.query.token.trim()) {
      token = req.query.token.trim();
    }

    if (!token) {
      return ApiResponse.error(res, 'Authentication required. Please sign in.', 401);
    }

    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        isEmailVerified: true,
        avatarUrl: true,
      },
    });

    if (!user) {
      return ApiResponse.error(res, 'User account no longer exists', 401);
    }

    if (user.status === 'SUSPENDED') {
      return ApiResponse.error(res, 'Your account has been suspended by administration', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    return ApiResponse.error(res, 'Invalid or expired authorization token', 401);
  }
};

export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 'Unauthorized', 401);
    }

    // Super Admin has universal platform privileges
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return ApiResponse.error(res, 'Access forbidden: Insufficient permissions for this action', 403);
    }

    next();
  };
};

export const requireSuperAdmin = requireRoles('SUPER_ADMIN');

export const requireVerifiedEmail = (req, res, next) => {
  if (!req.user) {
    return ApiResponse.error(res, 'Unauthorized', 401);
  }

  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  if (!req.user.isEmailVerified) {
    return ApiResponse.error(res, 'Please verify your email address to access this feature.', 403);
  }

  next();
};

export default {
  authenticate,
  requireRoles,
  requireSuperAdmin,
  requireVerifiedEmail,
};
