import jwt from 'jsonwebtoken';
import config from '../../config/index.js';
import { findUserById } from '../../db/database.js';

/* ──────────────────────────────────────
   Generate JWT
   ────────────────────────────────────── */
export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.display_name,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

/* ──────────────────────────────────────
   Verify JWT — Express middleware
   ────────────────────────────────────── */
export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.display_name,
      metadata: JSON.parse(user.metadata || '{}'),
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(403).json({ error: 'Invalid token' });
  }
}

/* ──────────────────────────────────────
   Role Gate — restrict to specific roles
   ────────────────────────────────────── */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role(s): ${roles.join(', ')}`,
      });
    }
    next();
  };
}

/* ──────────────────────────────────────
   Verify Socket.io token
   ────────────────────────────────────── */
export async function verifySocketToken(token) {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await findUserById(decoded.id);
    if (!user) return null;
    return {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.display_name,
      metadata: JSON.parse(user.metadata || '{}'),
    };
  } catch {
    return null;
  }
}
