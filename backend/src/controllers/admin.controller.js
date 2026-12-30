import { store, addAuditLog } from '../data/store.js';

export function getDoctors(_req, res) {
  return res.json({ success: true, data: store.doctors });
}

export function getStaff(_req, res) {
  const safeUsers = store.users.map(({ passwordHash, ...rest }) => rest);
  return res.json({ success: true, data: safeUsers });
}

export function getReports(_req, res) {
  const totalBilled = store.invoices.reduce((s, i) => s + i.total, 0);
  const totalCollected = store.invoices.reduce((s, i) => s + i.paid, 0);
  return res.json({
    success: true,
    data: {
      totalPatients: store.patients.length,
      totalAppointments: store.appointments.length,
      totalBilledETB: totalBilled,
      totalCollectedETB: totalCollected,
      outstandingETB: totalBilled - totalCollected,
    },
  });
}

export function getAuditLogs(_req, res) {
  return res.json({ success: true, data: store.auditLogs });
}

export function getSettings(_req, res) {
  return res.json({ success: true, data: store.settings });
}

export function updateSettings(req, res) {
  store.settings = { ...store.settings, ...req.body };
  addAuditLog(req.user, 'Updated clinic system settings');
  return res.json({ success: true, data: store.settings });
}
