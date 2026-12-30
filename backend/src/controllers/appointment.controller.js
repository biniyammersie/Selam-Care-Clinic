import { ROLES } from '../constants/permissions.js';
import { store, addAuditLog } from '../data/store.js';

export function getAppointments(req, res) {
  let list = store.appointments;
  if (req.user.role === ROLES.DOCTOR && req.user.doctorId) {
    list = list.filter((a) => a.doctorId === req.user.doctorId);
  }
  return res.json({ success: true, data: list });
}

export function createAppointment(req, res) {
  const { patientId, doctorId, date, time, type, notes } = req.body || {};
  if (!patientId || !doctorId || !date || !time) {
    return res.status(400).json({
      success: false,
      message: 'patientId, doctorId, date, and time are required.',
    });
  }

  const conflict = store.appointments.find(
    (a) =>
      a.doctorId === doctorId &&
      a.date === date &&
      a.time === time &&
      a.status !== 'Cancelled'
  );
  if (conflict) {
    return res.status(409).json({
      success: false,
      message: `Doctor already has an appointment at ${time} on ${date}.`,
    });
  }

  const patient = store.patients.find((p) => p.id === patientId);
  const doctor = store.doctors.find((d) => d.id === doctorId);

  const newApt = {
    id: `APT-${3001 + store.appointments.length}`,
    patientId,
    patientName: patient?.name || 'Unknown',
    doctorId,
    doctorName: doctor?.name || 'Unknown',
    department: doctor?.department || 'General Medicine',
    date,
    time,
    type: type || 'Consultation',
    status: 'Scheduled',
    notes: notes || '',
  };

  store.appointments.unshift(newApt);
  addAuditLog(req.user, `Scheduled appointment ${newApt.id}`);
  return res.status(201).json({ success: true, data: newApt });
}

export function updateAppointmentStatus(req, res) {
  const apt = store.appointments.find((a) => a.id === req.params.id);
  if (!apt) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  apt.status = req.body?.status || apt.status;
  addAuditLog(req.user, `Updated appointment ${apt.id} to ${apt.status}`);
  return res.json({ success: true, data: apt });
}

export function getQueue(req, res) {
  let list = store.queue;
  if (req.user.role === ROLES.DOCTOR && req.user.doctorId) {
    list = list.filter((q) => q.doctorId === req.user.doctorId);
  }
  return res.json({ success: true, data: list });
}

export function getPublicQueue(_req, res) {
  // Privacy-safe: never return patient names, phones, or diagnoses
  const sanitized = store.queue
    .filter((q) => q.status !== 'Completed')
    .map(({ queueNumber, department, room, status }) => ({
      queueNumber,
      department,
      room,
      status,
    }));
  return res.json({ success: true, data: sanitized });
}

export function checkInQueue(req, res) {
  const { patientId, department, doctorId, priority = 'Normal' } = req.body || {};
  if (!patientId || !department) {
    return res.status(400).json({
      success: false,
      message: 'patientId and department are required.',
    });
  }

  const duplicate = store.queue.find(
    (q) =>
      q.patientId === patientId &&
      q.department === department &&
      q.status !== 'Completed' &&
      q.status !== 'Cancelled'
  );
  if (duplicate) {
    return res.status(409).json({
      success: false,
      message: `Patient already has active queue ticket ${duplicate.queueNumber}.`,
    });
  }

  const patient = store.patients.find((p) => p.id === patientId);
  const doctor = store.doctors.find((d) => d.id === doctorId);
  const entry = {
    id: `Q-${101 + store.queue.length}`,
    queueNumber: `${department.charAt(0).toUpperCase()}-${String(store.queue.length + 1).padStart(3, '0')}`,
    patientId,
    patientName: patient?.name || 'Unknown',
    department,
    doctorId: doctorId || 'DOC-201',
    doctorName: doctor?.name || 'Unassigned',
    room: doctor?.room || 'Suite 101',
    priority,
    status: 'Waiting',
    arrivalTime: new Date().toTimeString().slice(0, 5),
  };

  store.queue.push(entry);
  addAuditLog(req.user, `Checked in ${entry.patientName} (${entry.queueNumber})`);
  return res.status(201).json({ success: true, data: entry });
}

export function transitionQueue(req, res) {
  const entry = store.queue.find((q) => q.id === req.params.id);
  if (!entry) {
    return res.status(404).json({ success: false, message: 'Queue entry not found.' });
  }
  const { status } = req.body || {};
  if (!['Waiting', 'Called', 'In Consultation', 'Completed', 'Cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid queue status.' });
  }

  entry.status = status;
  if (status === 'Called') {
    store.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Doctor Called Patient: ${entry.queueNumber}`,
      description: `${entry.doctorName} called ${entry.patientName} to ${entry.room}.`,
      targetRoles: [ROLES.RECEPTIONIST],
      read: false,
    });
  }

  addAuditLog(req.user, `Queue ${entry.id} transitioned to ${status}`);
  return res.json({ success: true, data: entry });
}
