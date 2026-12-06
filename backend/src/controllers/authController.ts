import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { clearAuthCookies, hashToken, issueSession } from '../config/tokens.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// POST /api/auth/register

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email and password are required' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { name, email: normalizedEmail, password: hashedPassword },
    });

    await issueSession(res, { id: newUser.id, email: newUser.email });

    res.status(201).json({ user: { name: newUser.name, email: newUser.email } });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// POST /api/auth/login

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });
    if (!user) {
      res.status(400).json({ error: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ error: 'Invalid email or password' });
      return;
    }

    await issueSession(res, { id: user.id, email: user.email });

    res.status(200).json({ user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
};

// POST /api/auth/refresh
// Exchanges a valid refresh token for a new access token + a NEW refresh token (rotation)
export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawToken = req.cookies?.refresh_token;
    if (!rawToken || typeof rawToken !== 'string') {
      res.status(401).json({ error: 'Refresh token required' });
      return;
    }

    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: { user: true },
    });

    if (!stored) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'Invalid refresh token, please log in again' });
      return;
    }

    if (stored.expiresAt < new Date()) {
      await prisma.refreshToken.deleteMany({ where: { id: stored.id } });
      clearAuthCookies(res);
      res.status(401).json({ error: 'Session expired, please log in again' });
      return;
    }

    // Delete the used token. If count is 0, another request already used it.
    const { count } = await prisma.refreshToken.deleteMany({ where: { id: stored.id } });
    if (count === 0) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'Refresh token already used, please log in again' });
      return;
    }

    await issueSession(res, { id: stored.user.id, email: stored.user.email });

    res.status(200).json({ user: { name: stored.user.name, email: stored.user.email } });
  } catch (err) {
    console.error('Refresh error:', err);
    res.status(500).json({ error: 'Could not refresh session' });
  }
};

//logout route: clears the refresh token cookie and deletes the refresh token from the database
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawToken = req.cookies?.refresh_token;
    if (rawToken && typeof rawToken === 'string') {
      // Revokes the session on the server, not just in the browser
      await prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(rawToken) } });
    }

    clearAuthCookies(res);
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed' });
  }
};