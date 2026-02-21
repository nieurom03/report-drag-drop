/**
 * Authentication routes
 * Requirements: 6.1
 */

import { Router, Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../auth/types';
import { authMiddleware } from '../auth/middleware';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const JWT_EXPIRATION = (process.env.JWT_EXPIRATION || '24h') as string;

// Mock user database (in production, this would be a real database)
const mockUsers: User[] = [
  { id: '1', username: 'viewer', role: 'viewer' },
  { id: '2', username: 'developer', role: 'developer' },
  { id: '3', username: 'admin', role: 'admin' },
];

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        error: {
          code: 'MISSING_CREDENTIALS',
          message: 'Username and password are required',
        },
      });
      return;
    }

    // Find user (in production, verify password hash)
    const user = mockUsers.find(u => u.username === username);

    if (!user) {
      res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username or password',
        },
      });
      return;
    }

    // Generate JWT token
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };
    
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'LOGIN_FAILED',
        message: 'Login failed',
      },
    });
  }
});

/**
 * POST /api/auth/logout
 * Invalidate token (client-side token removal)
 */
router.post('/logout', authMiddleware, (req: Request, res: Response) => {
  // In a stateless JWT system, logout is handled client-side by removing the token
  // For a more robust solution, implement token blacklisting
  res.json({
    message: 'Logged out successfully',
  });
});

/**
 * GET /api/auth/me
 * Return current user information
 */
router.get('/me', authMiddleware, (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'User not authenticated',
      },
    });
    return;
  }

  res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role,
    },
  });
});

export default router;
