import { useState } from 'react';
import { UserPlus, ShieldCheck, Power } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function UserManagementPage() {
  const { users, addUser, toggleUserStatus } = useClinic();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Receptionist',
    department: 'Front Desk',
    status: 'Active',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    addUser(form);
    setForm({
      name: '',
      email: '',
      role: 'Receptionist',
      department: 'Front Desk',
      status: 'Active',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
          <span>
            Role-based access control for <strong className="text-slate-900">{users.length}</strong> clinic staff accounts
          </span>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3B2D]"
        >
          <UserPlus className="w-4 h-4" />
          Add Staff User
        </button>
      </div>

      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F9F8]/70">
                  <td className="py-3.5 px-4 font-semibold text-[#0F4C3A] tabular-nums">
                    {u.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-[11px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">
                    {u.role}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{u.department}</td>
                  <td className="py-3.5 px-4 text-slate-500">{u.lastLogin}</td>
                  <td className="py-3.5 px-4">
                    <Badge status={u.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-[#F7F9F8] border border-[#E2E8E5] rounded hover:bg-slate-100"
                    >
                      <Power className="w-3 h-3" />
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Staff Account"
        subtitle="Provision system access for clinic personnel"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                <option value="Clinic Manager">Clinic Manager</option>
                <option value="Physician">Physician</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Lab Technician">Lab Technician</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Accountant">Accountant</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
