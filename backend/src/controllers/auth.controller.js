import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ROLE_PERMISSIONS } from '../constants/permissions.js';
import { store, addAuditLog } from '../data/store.js';

export function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  const user = store.users.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
  );
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  if (user.status !== 'Active') {
    return res.status(403).json({
      success: false,
      message: 'Account is inactive. Contact the Clinic Administrator.',
    });
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  addAuditLog(user, 'User logged in');

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      doctorId: user.doctorId || null,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      permissions: ROLE_PERMISSIONS[user.role] || [],
    },
  });
}

export function getMe(req, res) {
  return res.json({
    success: true,
    user: {
      ...req.user,
      permissions: ROLE_PERMISSIONS[req.user.role] || [],
    },
  });
}

export function logout(req, res) {
  addAuditLog(req.user, 'User logged out');
  return res.json({ success: true, message: 'Logged out successfully.' });
}
