import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { Response, CookieOptions } from 'express';
import { prisma } from './db.js';
import { getJwtSecret } from './jwt.js';

const isProduction = process.env.NODE_ENV === 'production';

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const REFRESH_COOKIE_PATH = '/api/boards/auth';

// ─── BASE COOKIE CONFIGURATION ───────────────────────

const baseCookie: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax'
};

// ─── ACCESS TOKEN COOKIE ──────────────────────────────

export const ACCESS_COOKIE_OPTIONS: CookieOptions = {
  ...baseCookie,
  maxAge: ACCESS_TTL_MS,
  path: '/'
};

// ─── REFRESH TOKEN COOKIE ─────────────────────────────

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  ...baseCookie,
  maxAge: REFRESH_TTL_MS,
  path: REFRESH_COOKIE_PATH
};

// ─── CLEAR COOKIES ────────────────────────────────────

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie('auth_token', {
    ...baseCookie,
    path: '/'
  });

  res.clearCookie('refresh_token', {
    ...baseCookie,
    path: REFRESH_COOKIE_PATH
  });

  // Remove legacy refresh cookie from previous configuration.
  res.clearCookie('refresh_token', {
    ...baseCookie,
    path: '/api/auth'
  });
};

// ─── HASH REFRESH TOKEN ───────────────────────────────

export const hashToken = (token: string): string =>
  crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

// ─── ISSUE SESSION ────────────────────────────────────

export const issueSession = async (
  res: Response,
  user: { id: string; email: string }
): Promise<void> => {
  const accessToken = jwt.sign(
    {
      userId: user.id,
      email: user.email
    },
    getJwtSecret(),
    {
      expiresIn: '15m'
    }
  );

  const refreshToken = crypto
    .randomBytes(48)
    .toString('hex');

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
    }
  });

  res.cookie(
    'auth_token',
    accessToken,
    ACCESS_COOKIE_OPTIONS
  );

  res.cookie(
    'refresh_token',
    refreshToken,
    REFRESH_COOKIE_OPTIONS
  );
};