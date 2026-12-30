import { Router } from 'express';
import {
  getMedicines,
  getBatches,
  getInventory,
  dispenseMedicine,
} from '../controllers/pharmacy.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { PERMISSIONS } from '../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/medicines', getMedicines);
router.get('/batches', requirePermission(PERMISSIONS.MANAGE_PHARMACY), getBatches);
router.get('/inventory', requirePermission(PERMISSIONS.MANAGE_PHARMACY), getInventory);
router.post('/dispense', requirePermission(PERMISSIONS.MANAGE_PHARMACY), dispenseMedicine);

export default router;
