import { Router } from 'express';
import {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  archivePatient,
  mergePatients,
  createCorrectionRequest,
} from '../controllers/patient.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { PERMISSIONS } from '../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', getPatients);
router.get('/:id', getPatientById);
router.post('/', requirePermission(PERMISSIONS.REGISTER_PATIENT), createPatient);
router.put('/:id', requirePermission(PERMISSIONS.EDIT_PATIENT_DEMOGRAPHICS), updatePatient);
router.patch('/:id/archive', requirePermission(PERMISSIONS.ARCHIVE_PATIENT), archivePatient);
router.post('/merge', requirePermission(PERMISSIONS.MERGE_PATIENTS), mergePatients);
router.post('/:id/correction-requests', requirePermission(PERMISSIONS.EDIT_PATIENT_DEMOGRAPHICS), createCorrectionRequest);

export default router;
