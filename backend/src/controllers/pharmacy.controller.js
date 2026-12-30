import { store, addAuditLog } from '../data/store.js';

export function getMedicines(_req, res) {
  return res.json({ success: true, data: store.medicines });
}

export function getBatches(_req, res) {
  return res.json({ success: true, data: store.batches });
}

export function getInventory(_req, res) {
  return res.json({ success: true, data: store.inventory });
}

export function dispenseMedicine(req, res) {
  const { patientId, rxId, medicineName, qty = 30 } = req.body || {};
  const med = store.medicines.find(
    (m) => m.name.toLowerCase() === String(medicineName || '').toLowerCase()
  );
  if (!med) {
    return res.status(404).json({ success: false, message: 'Medicine not found.' });
  }
  if (med.stock < Number(qty)) {
    return res.status(400).json({ success: false, message: 'Insufficient stock.' });
  }

  med.stock -= Number(qty);
  const record = store.medicalRecords[patientId];
  const rx = record?.prescriptions.find((r) => r.id === rxId);
  if (rx) rx.status = 'Dispensed';

  addAuditLog(req.user, `Dispensed ${med.name} x${qty} (${rxId || 'walk-in'})`);
  return res.json({ success: true, data: med });
}
