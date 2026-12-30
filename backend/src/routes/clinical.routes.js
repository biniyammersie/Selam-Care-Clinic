import { Router } from 'express';
import {
  getMedicalRecord,
  saveVitals,
  saveConsultation,
  amendConsultation,
  createPrescription,
  createLabRequest,
  updateLabResult,
} from '../controllers/clinical.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { PERMISSIONS } from '../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/records/:patientId', requirePermission(PERMISSIONS.VIEW_CLINICAL_HISTORY), getMedicalRecord);
router.post('/records/:patientId/vitals', requirePermission(PERMISSIONS.EDIT_VITALS), saveVitals);
router.post('/records/:patientId/consultations', requirePermission(PERMISSIONS.EDIT_CONSULTATIONS), saveConsultation);
router.post('/records/:patientId/consultations/:dxId/amend', requirePermission(PERMISSIONS.EDIT_CONSULTATIONS), amendConsultation);
router.post('/records/:patientId/prescriptions', requirePermission(PERMISSIONS.CREATE_PRESCRIPTIONS), createPrescription);

router.post('/labs', requirePermission(PERMISSIONS.REQUEST_LABS), createLabRequest);
router.patch('/labs/:id', requirePermission(PERMISSIONS.VIEW_CLINICAL_HISTORY), updateLabResult);

export default router;
