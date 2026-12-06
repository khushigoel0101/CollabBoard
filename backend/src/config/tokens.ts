import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import { prisma } from './db.js';
import { getJwtSecret } from './jwt.js';

const ACCESS_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const isProduction = process.env.NODE_ENV === 'production';

const baseCookie = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? ('none' as const) : ('lax' as const),
};



// Access token cookie: sent on every request
export const ACCESS_COOKIE_OPTIONS = {
  ...baseCookie,
  maxAge: ACCESS_TTL_MS,
  path: '/',
};

// Refresh token cookie: only sent to /api/auth/* (refresh + logout)
export const REFRESH_COOKIE_OPTIONS = {
  ...baseCookie,
  maxAge: REFRESH_TTL_MS,
  path: '/api/boards/auth',
};

// clearCookie needs the same path as the cookie it removes
export const clearAuthCookies = (res: Response): void => {
  res.clearCookie('auth_token', { ...baseCookie, path: '/' });
  res.clearCookie('refresh_token', { ...baseCookie, path: '/api/boards/auth' });
};

// Only the hash is stored in the database, never the raw token
export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

// Creates a new access JWT + refresh token, stores the refresh hash, sets both cookies
export const issueSession = async (
  res: Response,
  user: { id: string; email: string }
): Promise<void> => {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email },
    getJwtSecret(),
    { expiresIn: '15m' }
  );

  const refreshToken = crypto.randomBytes(48).toString('hex');

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  res.cookie('auth_token', accessToken, ACCESS_COOKIE_OPTIONS);
  res.cookie('refresh_token', refreshToken, REFRESH_COOKIE_OPTIONS);
};