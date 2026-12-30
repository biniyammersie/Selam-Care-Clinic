import { Router } from 'express';
import {
  getInvoices,
  createInvoice,
  recordPayment,
  getShifts,
  openShift,
  closeShift,
} from '../controllers/billing.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { PERMISSIONS } from '../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/invoices', getInvoices);
router.post('/invoices', requirePermission(PERMISSIONS.CREATE_INVOICE), createInvoice);
router.post('/invoices/:id/payments', requirePermission(PERMISSIONS.COLLECT_PAYMENT), recordPayment);

router.get('/shifts', requirePermission(PERMISSIONS.COLLECT_PAYMENT), getShifts);
router.post('/shifts/open', requirePermission(PERMISSIONS.COLLECT_PAYMENT), openShift);
router.post('/shifts/:id/close', requirePermission(PERMISSIONS.COLLECT_PAYMENT), closeShift);

export default router;
