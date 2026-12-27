import { useState, useEffect } from 'react';
import Modal from './Modal';
import { useClinic } from '../../context/ClinicContext';

const INITIAL_FORM = {
  name: '',
  gender: 'Female',
  age: '',
  dob: '',
  phone: '',
  email: '',
  bloodGroup: 'Unknown',
  address: '',
  allergies: 'None',
  emergencyContact: '',
  status: 'Active',
};

export default function PatientFormModal({ isOpen, onClose, patient = null }) {
  const { addPatient, updatePatient } = useClinic();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (patient) {
      setForm({
        name: patient.name || '',
        gender: patient.gender || 'Female',
        age: patient.age || '',
        dob: patient.dob || '',
        phone: patient.phone || '',
        email: patient.email || '',
        bloodGroup: patient.bloodGroup || 'O+',
        address: patient.address || '',
        allergies: patient.allergies || 'None',
        emergencyContact: patient.emergencyContact || '',
        status: patient.status || 'Active',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [patient, isOpen]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.age || Number(form.age) < 0 || Number(form.age) > 120)
      nextErrors.age = 'Valid age (0–120) is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      nextErrors.email = 'Enter a valid email address.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = { ...form, age: Number(form.age) };
    if (patient) {
      updatePatient(patient.id, payload);
    } else {
      addPatient(payload);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={patient ? `Edit Patient — ${patient.id}` : 'Register New Patient'}
      subtitle={
        patient
          ? 'Update demographic and contact details'
          : 'Enter patient demographics for clinic registration'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Abebe Bikila Tadesse"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="34"
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
              />
              {errors.age && (
                <p className="text-xs text-red-600 mt-1">{errors.age}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Blood Group
              </label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A] bg-white"
              >
                {['Unknown', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+251 911 234 567"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
            {errors.phone && (
              <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="patient@example.com"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Known Allergies
            </label>
            <input
              type="text"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder="e.g. Penicillin or None"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Emergency Contact
            </label>
            <input
              type="text"
              value={form.emergencyContact}
              onChange={(e) =>
                setForm({ ...form, emergencyContact: e.target.value })
              }
              placeholder="Name & phone"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Residential Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Sub-City, Woreda, Addis Ababa"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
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
            {patient ? 'Save Changes' : 'Register Patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
