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
      method: 'â€”',
    };
    store.invoices.unshift(inv);
  }

  addAuditLog(req.user, `Saved ${status} consultation for ${patientId}`);
  return res.status(201).json({ success: true, data: dx });
}

export function amendConsultation(req, res) {
  const { patientId, dxId } = req.params;
  const record = store.medicalRecords[patientId];
  const dx = record?.diagnoses.find((d) => d.id === dxId);
  if (!dx) {
    return res.status(404).json({ success: false, message: 'Clinical record not found.' });
  }
  const amendment = {
    id: `AMD-${Date.now()}`,
    date: new Date().toISOString(),
    by: req.user.name,
    note: req.body?.note || '',
  };
  dx.amendments = [...(dx.amendments || []), amendment];
  addAuditLog(req.user, `Amended clinical record ${dxId} (${patientId})`);
  return res.json({ success: true, data: dx });
}

export function createPrescription(req, res) {
  const { patientId } = req.params;
  const { medication, dosage, quantity = 30 } = req.body || {};
  if (!medication) {
    return res.status(400).json({ success: false, message: 'Medication is required.' });
  }
  if (!store.medicalRecords[patientId]) {
    store.medicalRecords[patientId] = { vitals: {}, diagnoses: [], prescriptions: [] };
  }
  const rx = {
    id: `RX-${500 + Math.floor(Math.random() * 400)}`,
    medication,
    dosage: dosage || 'As directed',
    quantity: Number(quantity),
    prescriber: req.user.name,
    status: 'Pending',
  };
  store.medicalRecords[patientId].prescriptions.unshift(rx);
  addAuditLog(req.user, `Prescribed ${medication} for ${patientId}`);
  return res.status(201).json({ success: true, data: rx });
}

export function createLabRequest(req, res) {
  const { patientId, testName, priority = 'Routine' } = req.body || {};
  if (!patientId || !testName) {
    return res.status(400).json({ success: false, message: 'patientId and testName are required.' });
  }
  const patient = store.patients.find((p) => p.id === patientId);
  const lab = {
    id: `LAB-${401 + store.labTests.length}`,
    patientId,
    patientName: patient?.name || patientId,
    testName,
    priority,
    status: 'Pending',
    result: 'Awaiting sample processing',
  };
  store.labTests.unshift(lab);
  addAuditLog(req.user, `Requested lab ${testName} (${lab.id})`);
  return res.status(201).json({ success: true, data: lab });
}

export function updateLabResult(req, res) {
  const lab = store.labTests.find((l) => l.id === req.params.id);
  if (!lab) {
    return res.status(404).json({ success: false, message: 'Lab test not found.' });
  }
  lab.status = req.body?.status || lab.status;
  lab.result = req.body?.result || lab.result;
  addAuditLog(req.user, `Updated lab ${lab.id}`);
  return res.json({ success: true, data: lab });
}
