import path from 'path';
import { AuthService } from '../services/auth.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { prisma } from '../config/prisma.js';
import { replaceInCloudinary, uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

// Secure cookie configuration for refresh tokens
const isProduction = process.env.NODE_ENV === 'production';
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const result = await AuthService.registerUser({ name, email, password, role });

    res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);

    return ApiResponse.created(res, 'Registration successful! Welcome to Confera.', result);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const userAgent = req.headers['user-agent'];

    const result = await AuthService.loginUser({ email, password, ipAddress, userAgent });

    res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);

    return ApiResponse.success(res, 'Sign in successful', result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  res.clearCookie('token', {
    path: '/',
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  });
  res.clearCookie('refreshToken', {
    path: '/',
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  });
  return ApiResponse.success(res, 'Logged out successfully');
};

export const getMe = async (req, res, next) => {
  try {
    const user = await AuthService.getCurrentUser(req.user.id);
    return ApiResponse.success(res, 'User profile retrieved', user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const updated = await AuthService.updateUserProfile(req.user.id, req.body);
    return ApiResponse.success(res, 'Profile updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await AuthService.changeUserPassword(req.user.id, currentPassword, newPassword);
    return ApiResponse.success(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      return ApiResponse.error(res, 'Refresh token is required', 400);
    }

    const result = await AuthService.refreshAccessToken(token);
    return ApiResponse.success(res, 'Token refreshed successfully', result);
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const token = req.query.token || req.body.token;
    if (!token) {
      return ApiResponse.error(res, 'Verification token is required', 400);
    }

    const verifiedUser = await AuthService.verifyEmailToken(token);
    return ApiResponse.success(res, 'Email verified successfully! You can now fully access the platform.', verifiedUser);
  } catch (error) {
    next(error);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    await AuthService.sendVerificationEmail(email);
    return ApiResponse.success(res, 'Verification email sent if the address is registered.');
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await AuthService.requestPasswordReset(email);
    return ApiResponse.success(res, 'If an account exists with this email, a password reset link has been dispatched.', result);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await AuthService.resetPasswordWithToken(token, password);
    return ApiResponse.success(res, 'Your password has been successfully reset. Please log in with your new credentials.');
  } catch (error) {
    next(error);
  }
};

export const uploadProfileAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return ApiResponse.error(res, 'Please select a JPG, PNG, or WebP image file.', 400);
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    const ext = path.extname(req.file.originalname || '').replace('.', '').toLowerCase() || 'jpg';
    const folder = `conference-platform/profiles/${user.id}`;
    const uploaded = user.avatarPublicId
      ? await replaceInCloudinary(user.avatarPublicId, req.file.buffer, { folder, ext })
      : await uploadToCloudinary(req.file.buffer, { folder, ext });

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        avatarUrl: uploaded.url,
        avatarPublicId: uploaded.publicId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatarUrl: true,
        avatarPublicId: true,
        phone: true,
        bio: true,
      },
    });

    return ApiResponse.success(res, 'Profile picture updated successfully', {
      url: uploaded.url,
      publicId: uploaded.publicId,
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProfileAvatar = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    if (user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId).catch(() => {});
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: null, avatarPublicId: null },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatarUrl: true,
        avatarPublicId: true,
        phone: true,
        bio: true,
      },
    });

    return ApiResponse.success(res, 'Profile picture removed', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};

export default {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  uploadProfileAvatar,
  deleteProfileAvatar,
  changePassword,
  refreshToken,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
};
