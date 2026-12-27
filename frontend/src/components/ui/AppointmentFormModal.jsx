import { useState, useEffect } from 'react';
import Modal from './Modal';
import { useClinic } from '../../context/ClinicContext';

export default function AppointmentFormModal({
  isOpen,
  onClose,
  appointment = null,
}) {
  const { patients, doctors, addAppointment, updateAppointment } = useClinic();

  const [form, setForm] = useState({
    patientId: '',
    doctorId: '',
    date: '2026-12-27',
    time: '10:00',
    type: 'Consultation',
    status: 'Scheduled',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (appointment) {
      setForm({
        patientId: appointment.patientId || '',
        doctorId: appointment.doctorId || '',
        date: appointment.date || '2026-12-27',
        time: appointment.time || '10:00',
        type: appointment.type || 'Consultation',
        status: appointment.status || 'Scheduled',
        notes: appointment.notes || '',
      });
    } else {
      setForm({
        patientId: patients[0]?.id || '',
        doctorId: doctors[0]?.id || '',
        date: '2026-12-27',
        time: '10:00',
        type: 'Consultation',
        status: 'Scheduled',
        notes: '',
      });
    }
    setErrors({});
  }, [appointment, isOpen, patients, doctors]);

  const validate = () => {
    const next = {};
    if (!form.patientId) next.patientId = 'Select a patient.';
    if (!form.doctorId) next.doctorId = 'Select a doctor.';
    if (!form.date) next.date = 'Date is required.';
    if (!form.time) next.time = 'Time is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedPatient = patients.find((p) => p.id === form.patientId);
    const selectedDoctor = doctors.find((d) => d.id === form.doctorId);

    const payload = {
      ...form,
      patientName: selectedPatient?.name || 'Unknown Patient',
      doctorName: selectedDoctor?.name || 'Unknown Doctor',
      department: selectedDoctor?.department || 'General Medicine',
    };

    if (appointment) {
      updateAppointment(appointment.id, payload);
    } else {
      addAppointment(payload);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        appointment
          ? `Edit Appointment — ${appointment.id}`
          : 'Schedule New Appointment'
      }
      subtitle="Assign patient, attending physician, and time slot"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Patient <span className="text-red-500">*</span>
          </label>
          <select
            value={form.patientId}
            onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
          >
            <option value="">Select patient...</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id})
              </option>
            ))}
          </select>
          {errors.patientId && (
            <p className="text-xs text-red-600 mt-1">{errors.patientId}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Attending Doctor <span className="text-red-500">*</span>
          </label>
          <select
            value={form.doctorId}
            onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
          >
            <option value="">Select doctor...</option>
            {doctors
              .filter((d) => d.status === 'Active')
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.department}
                </option>
              ))}
          </select>
          {errors.doctorId && (
            <p className="text-xs text-red-600 mt-1">{errors.doctorId}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Appointment Type
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
            >
              <option value="Consultation">Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="New Visit">New Visit</option>
              <option value="Checkup">Checkup</option>
              <option value="Diagnostic">Diagnostic</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Clinical Reason / Notes
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Brief reason for visit..."
            className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
          />
        </div>

        <div className="pt-3 border-t border-[#E2E8E5] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3B2D]"
          >
            {appointment ? 'Save Appointment' : 'Create Appointment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
