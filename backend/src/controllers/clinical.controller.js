import { store, addAuditLog } from '../data/store.js';

export function getMedicalRecord(req, res) {
  const { patientId } = req.params;
  const record = store.medicalRecords[patientId] || {
    vitals: {},
    diagnoses: [],
    prescriptions: [],
  };
  return res.json({ success: true, data: record });
}

export function saveVitals(req, res) {
  const { patientId } = req.params;
  if (!store.medicalRecords[patientId]) {
    store.medicalRecords[patientId] = { vitals: {}, diagnoses: [], prescriptions: [] };
  }
  store.medicalRecords[patientId].vitals = {
    ...store.medicalRecords[patientId].vitals,
    ...req.body,
    recordedBy: req.user.name,
  };
  addAuditLog(req.user, `Updated vitals for ${patientId}`);
  return res.json({ success: true, data: store.medicalRecords[patientId].vitals });
}

export function saveConsultation(req, res) {
  const { patientId } = req.params;
  const { condition, icd10, notes, status = 'Finalized' } = req.body || {};
  if (!condition) {
    return res.status(400).json({ success: false, message: 'Diagnosis condition is required.' });
  }
  if (!store.medicalRecords[patientId]) {
    store.medicalRecords[patientId] = { vitals: {}, diagnoses: [], prescriptions: [] };
  }
  const dx = {
    id: `DX-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    doctor: req.user.name,
    condition,
    icd10: icd10 || '',
    notes: notes || '',
    status,
    amendments: [],
  };
  store.medicalRecords[patientId].diagnoses.unshift(dx);

  if (status === 'Finalized') {
    const patient = store.patients.find((p) => p.id === patientId);
    const inv = {
      id: `INV-2026-0${81 + store.invoices.length}`,
      patientId,
      patientName: patient?.name || patientId,
      date: new Date().toISOString().split('T')[0],
      total: 850,
      paid: 0,
      status: 'Pending',
      method: '—',
    };
    store.invoices.unshift(inv);
  }
