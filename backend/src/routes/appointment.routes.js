import { Router } from 'express';
import {
  getAppointments,
  createAppointment,
  updateAppointmentStatus,
  getQueue,
  getPublicQueue,
  checkInQueue,
  transitionQueue,
} from '../controllers/appointment.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { PERMISSIONS } from '../constants/permissions.js';

const router = Router();

router.get('/queue/public', getPublicQueue);

router.use(authenticate);
router.get('/appointments', getAppointments);
router.post('/appointments', requirePermission(PERMISSIONS.MANAGE_APPOINTMENTS), createAppointment);
router.patch('/appointments/:id/status', requirePermission(PERMISSIONS.MANAGE_APPOINTMENTS), updateAppointmentStatus);

router.get('/queue', getQueue);
router.post('/queue/check-in', requirePermission(PERMISSIONS.MANAGE_QUEUE), checkInQueue);
router.patch('/queue/:id/transition', requirePermission(PERMISSIONS.EDIT_CONSULTATIONS), transitionQueue);

export default router;
