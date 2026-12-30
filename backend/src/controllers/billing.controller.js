import { store, addAuditLog } from '../data/store.js';
import { isPositiveNumber } from '../utils/validators.js';

export function getInvoices(_req, res) {
  return res.json({ success: true, data: store.invoices });
}

export function createInvoice(req, res) {
  const { patientId, total } = req.body || {};
  if (!patientId || !isPositiveNumber(total)) {
    return res.status(400).json({
      success: false,
      message: 'Valid patientId and positive total are required.',
    });
  }
  const patient = store.patients.find((p) => p.id === patientId);
  const inv = {
    id: `INV-2026-0${81 + store.invoices.length}`,
    patientId,
    patientName: patient?.name || patientId,
    date: new Date().toISOString().split('T')[0],
    total: Number(total),
    paid: 0,
    status: 'Pending',
    method: 'â€”',
  };
  store.invoices.unshift(inv);
  addAuditLog(req.user, `Created invoice ${inv.id} (ETB ${inv.total})`);
  return res.status(201).json({ success: true, data: inv });
}

export function recordPayment(req, res) {
  const inv = store.invoices.find((i) => i.id === req.params.id);
  if (!inv) {
    return res.status(404).json({ success: false, message: 'Invoice not found.' });
  }
  const { amount, method = 'Cash' } = req.body || {};
  if (!isPositiveNumber(amount)) {
    return res.status(400).json({ success: false, message: 'Positive payment amount required.' });
  }

  inv.paid = Math.min(inv.total, inv.paid + Number(amount));
  inv.status = inv.paid >= inv.total ? 'Paid' : 'Partial';
  inv.method = method;

  addAuditLog(req.user, `Recorded ${method} payment ETB ${amount} for ${inv.id}`);
  return res.json({ success: true, data: inv });
}

export function getShifts(_req, res) {
  return res.json({ success: true, data: store.cashierShifts });
}

export function openShift(req, res) {
  const shift = {
    id: `SHF-0${store.cashierShifts.length + 1}`,
    cashier: req.user.name,
    openedAt: new Date().toISOString(),
    openingBalance: Number(req.body?.openingBalance) || 0,
    expectedClosing: Number(req.body?.openingBalance) || 0,
    actualClosing: null,
    status: 'Open',
  };
  store.cashierShifts.unshift(shift);
  addAuditLog(req.user, `Opened cashier shift ${shift.id}`);
  return res.status(201).json({ success: true, data: shift });
}

export function closeShift(req, res) {
  const shift = store.cashierShifts.find((s) => s.id === req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Shift not found.' });
  }
  const actual = Number(req.body?.actualClosing) || 0;
  shift.actualClosing = actual;
  shift.variance = actual - shift.expectedClosing;
  shift.status = 'Pending Approval';
  addAuditLog(req.user, `Closed cashier shift ${shift.id}`);
  return res.json({ success: true, data: shift });
}
