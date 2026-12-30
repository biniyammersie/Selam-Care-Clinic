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

