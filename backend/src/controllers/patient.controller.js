import { ROLES } from '../constants/permissions.js';
import { store, addAuditLog } from '../data/store.js';
import { sanitizeString } from '../utils/validators.js';

function sanitizePatientForRole(patient, role) {
  if (role === ROLES.RECEPTIONIST) {
    const { bloodGroup, allergies, existingConditions, ...adminFields } = patient;
    return adminFields;
  }
  if (role === ROLES.DOCTOR) {
    const { phone, registrationDate, lastVisit, ...clinicalFields } = patient;
    return clinicalFields;
  }
  return patient;
}

export function getPatients(req, res) {
  const { search = '', status } = req.query;
  const q = String(search).trim().toLowerCase();

  const filtered = store.patients.filter((p) => {
    if (status && p.status !== status) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q)
    );
  });

  return res.json({
    success: true,
    data: filtered.map((p) => sanitizePatientForRole(p, req.user.role)),
  });
}

export function getPatientById(req, res) {
  const patient = store.patients.find((p) => p.id === req.params.id);
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found.' });
  }
  return res.json({
    success: true,
    data: sanitizePatientForRole(patient, req.user.role),
  });
}

export function createPatient(req, res) {
  const name = sanitizeString(req.body?.name);
  const phone = sanitizeString(req.body?.phone);
  if (!name || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Patient name and phone are required.',
    });
  }

  const newPatient = {
    id: `PAT-${1001 + store.patients.length}`,
    name,
    gender: sanitizeString(req.body.gender) || 'Female',
    age: Number(req.body.age) || 30,
    dob: sanitizeString(req.body.dob) || '',
    phone,
    subCity: sanitizeString(req.body.subCity) || 'Addis Ababa',
    bloodGroup: sanitizeString(req.body.bloodGroup) || 'Unknown',
    allergies: sanitizeString(req.body.allergies) || 'None',
    existingConditions: sanitizeString(req.body.existingConditions) || '',
    registrationDate: new Date().toISOString().split('T')[0],
    lastVisit: new Date().toISOString().split('T')[0],
    status: 'Active',
  };

  store.patients.unshift(newPatient);
  addAuditLog(req.user, `Registered patient ${newPatient.name} (${newPatient.id})`);

  return res.status(201).json({ success: true, data: newPatient });
}

export function updatePatient(req, res) {
  const idx = store.patients.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Patient not found.' });
  }

  store.patients[idx] = {
    ...store.patients[idx],
    name: sanitizeString(req.body.name) || store.patients[idx].name,
    phone: sanitizeString(req.body.phone) || store.patients[idx].phone,
    subCity: sanitizeString(req.body.subCity) || store.patients[idx].subCity,
    status: sanitizeString(req.body.status) || store.patients[idx].status,
  };

  addAuditLog(req.user, `Updated patient ${req.params.id}`);
  return res.json({ success: true, data: store.patients[idx] });
}

export function archivePatient(req, res) {
  const patient = store.patients.find((p) => p.id === req.params.id);
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found.' });
  }
  patient.status = 'Archived';
  addAuditLog(req.user, `Archived patient ${patient.id}`);
  return res.json({ success: true, data: patient });
}

export function mergePatients(req, res) {
  const { primaryId, duplicateId } = req.body || {};
  if (!primaryId || !duplicateId || primaryId === duplicateId) {
    return res.status(400).json({
      success: false,
      message: 'Valid primaryId and duplicateId are required.',
    });
  }
  const dupIdx = store.patients.findIndex((p) => p.id === duplicateId);
  if (dupIdx === -1) {
    return res.status(404).json({ success: false, message: 'Duplicate patient not found.' });
  }
  store.patients.splice(dupIdx, 1);
  addAuditLog(req.user, `Merged ${duplicateId} into ${primaryId}`);
  return res.json({ success: true, message: `Merged ${duplicateId} into ${primaryId}.` });
}

export function createCorrectionRequest(req, res) {
  const { field, requestedValue, reason } = req.body || {};
  if (!field || !requestedValue) {
    return res.status(400).json({
      success: false,
      message: 'Field and requestedValue are required.',
    });
  }
  const entry = {
    id: `COR-${store.correctionRequests.length + 1}`,
    patientId: req.params.id,
    field: sanitizeString(field),
    requestedValue: sanitizeString(requestedValue),
    reason: sanitizeString(reason),
    status: 'Pending',
    date: new Date().toISOString().split('T')[0],
  };
  store.correctionRequests.unshift(entry);
  addAuditLog(req.user, `Submitted correction request ${entry.id} for ${req.params.id}`);
  return res.status(201).json({ success: true, data: entry });
}
