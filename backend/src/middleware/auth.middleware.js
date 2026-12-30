import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { roleHasPermission } from '../constants/permissions.js';
import { store } from '../data/store.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide a valid Bearer token.',
    });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = store.users.find((u) => u.id === decoded.sub && u.status === 'Active');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or inactive.',
      });
    }
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      doctorId: user.doctorId || null,
      department: user.department,
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token.',
    });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }
    return next();
  };
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user || !roleHasPermission(req.user.role, permission)) {
      return res.status(403).json({
        success: false,
        message: `Missing required permission: ${permission}`,
      });
    }
    return next();
  };
}
