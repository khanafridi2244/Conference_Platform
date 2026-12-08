import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export const signToken = (payload, expiresIn = ENV.JWT_EXPIRES_IN) => {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn });
};

export const verifyToken = (token) => {
  return jwt.verify(token, ENV.JWT_SECRET);
};

export const signRefreshToken = (payload, expiresIn = ENV.JWT_REFRESH_EXPIRES_IN) => {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, { expiresIn });
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET);
};
