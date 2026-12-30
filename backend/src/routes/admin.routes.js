import { Router } from 'express';
import {
  getDoctors,
  getStaff,
  getReports,
  getAuditLogs,
  getSettings,
  updateSettings,
} from '../controllers/admin.controller.js';
import { authenticate, allowRoles } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/doctors', getDoctors);
router.get('/staff', allowRoles(ROLES.ADMIN), getStaff);
router.get('/reports', allowRoles(ROLES.ADMIN), getReports);
router.get('/audit-logs', allowRoles(ROLES.ADMIN), getAuditLogs);
router.get('/settings', allowRoles(ROLES.ADMIN), getSettings);
router.put('/settings', allowRoles(ROLES.ADMIN), updateSettings);

export default router;
