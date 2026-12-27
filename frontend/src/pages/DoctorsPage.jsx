import { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Phone,
  Clock,
  Building2,
  Edit3,
  CheckCircle2,
  XCircle,
  Shield,
  Users,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { ROLE_PERMISSIONS } from '../constants/roles';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

const TABS = [
  { id: 'directory', label: 'Doctors & Staff Directory' },
  { id: 'departments', label: 'Departments' },
  { id: 'leave', label: 'Leave & Attendance' },
  { id: 'roles', label: 'Roles & Permissions' },
];

export default function DoctorsPage() {
  const {
    doctors,
    departments,
    leaveRequests,
    users,
    addDoctor,
    updateDoctor,
    addDepartment,
    updateLeaveStatus,
  } = useClinic();

  const [activeTab, setActiveTab] = useState('directory');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [deptOpen, setDeptOpen] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', head: '', rooms: '', hours: '08:00 – 17:00' });

  const [form, setForm] = useState({
    name: '',
    jobTitle: 'Consultant Physician',
    specialization: '',
    department: 'General Medicine',
    licenseNo: '',
    phone: '',
    email: '',
    availability: 'Available',
    schedule: 'Mon–Fri, 08:00 – 16:00',
    shift: 'Morning Shift',
    room: 'Suite 101',
    status: 'Active',
  });

  const openAdd = () => {
    setEditingDoc(null);
    setForm({
      name: '',
      jobTitle: 'Consultant Physician',
      specialization: '',
      department: 'General Medicine',
      licenseNo: '',
      phone: '',
      email: '',
      availability: 'Available',
      schedule: 'Mon–Fri, 08:00 – 16:00',
      shift: 'Morning Shift',
      room: 'Suite 101',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditingDoc(doc);
    setForm({ ...doc });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.specialization.trim()) return;
    if (editingDoc) {
      updateDoctor(editingDoc.id, form);
    } else {
      addDoctor(form);
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q)
    );
  }, [doctors, search]);

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl px-4 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-3.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'border-[#123B35] text-[#123B35] font-semibold'
                  : 'border-transparent text-[#718096] hover:text-[#253342]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Staff / Doctor
        </button>
      </div>

      {/* Staff Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Staff" value={users.length + doctors.length - 1} subtitle="Across all units" icon={Users} />
        <StatCard title="Active Doctors" value={doctors.filter((d) => d.status === 'Active').length} subtitle={`${doctors.filter((d) => d.availability === 'Available').length} available now`} icon={CheckCircle2} />
        <StatCard title="Departments" value={departments.length} subtitle="Clinical & diagnostic" icon={Building2} />
        <StatCard title="Pending Leave" value={leaveRequests.filter((l) => l.status === 'Pending').length} subtitle="Awaiting approval" icon={Clock} />
      </div>

      {/* TAB 1: DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doctor, specialty, department..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-col justify-between hover:border-[#123B35]/40 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#EAF5F1] text-[#123B35] flex items-center justify-center font-semibold text-sm shrink-0">
                        {doc.name.replace('Dr.', '').trim().split(' ').slice(0, 2).map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#253342]">{doc.name}</h3>
                        <p className="text-xs text-[#16866F] font-medium">{doc.specialization}</p>
                        <p className="text-[11px] text-[#718096]">{doc.licenseNo || 'ETH-MED'}</p>
                      </div>
                    </div>
                    <Badge status={doc.availability} />
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-[#718096]">
                    <p className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> {doc.department} · {doc.room}</p>
                    <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {doc.schedule} ({doc.shift || 'Day'})</p>
                    <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {doc.phone}</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Badge status={doc.status} />
                  <button
                    type="button"
                    onClick={() => openEdit(doc)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#123B35] hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DEPARTMENTS */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => setDeptOpen(true)} className="px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg">
              + Create Department
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {departments.map((d) => (
              <div key={d.id} className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-[#253342]">{d.name}</h4>
                  <span className="px-2 py-0.5 rounded bg-[#EAF5F1] text-[#123B35] font-semibold">{d.staffCount} staff</span>
                </div>
                <p className="text-[#718096]">Head: <strong className="text-[#253342]">{d.head}</strong></p>
                <p className="text-[#718096]">Location: {d.rooms} · Hours: {d.hours}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LEAVE & ATTENDANCE */}
      {activeTab === 'leave' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#253342]">Staff Leave Requests</h3>
          {leaveRequests.map((l) => (
            <div key={l.id} className="p-4 rounded-xl border border-[#E2E8E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#253342]">{l.staffName} — {l.type}</p>
                <p className="text-[#718096]">{l.dates} · {l.reason}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={l.status} />
                {l.status === 'Pending' && (
                  <>
                    <button type="button" onClick={() => updateLeaveStatus(l.id, 'Approved')} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700"><CheckCircle2 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => updateLeaveStatus(l.id, 'Rejected')} className="p-1.5 rounded-lg bg-red-50 text-red-700"><XCircle className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: ROLES & PERMISSIONS MATRIX */}
      {activeTab === 'roles' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#E2E8E5] flex items-center gap-2 text-xs font-semibold text-[#253342]">
            <Shield className="w-4 h-4 text-[#123B35]" />
            Role-Based Access Control Matrix
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Edit Patients</th>
                  <th className="py-3 px-4">Consultation</th>
                  <th className="py-3 px-4">Dispense Rx</th>
                  <th className="py-3 px-4">Collect Payment</th>
                  <th className="py-3 px-4">Manage Staff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(ROLE_PERMISSIONS).map(([roleName, p]) => (
                  <tr key={roleName}>
                    <td className="py-3 px-4 font-semibold text-[#253342]">{roleName}</td>
                    <td className="py-3 px-4">{p.canEditPatients ? 'Yes' : '—'}</td>
                    <td className="py-3 px-4">{p.canWriteConsultation ? 'Yes' : '—'}</td>
                    <td className="py-3 px-4">{p.canDispense ? 'Yes' : '—'}</td>
                    <td className="py-3 px-4">{p.canCollectPayment ? 'Yes' : '—'}</td>
                    <td className="py-3 px-4">{p.canManageStaff ? 'Yes' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Doctor Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDoc ? `Edit ${editingDoc.name}` : 'Register Doctor / Staff'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#253342] mb-1">Full Name *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Specialization *</label>
              <input type="text" required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Department</label>
              <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">License Number</label>
              <input type="text" value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Availability</label>
              <select value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white">
                <option value="Available">Available</option>
                <option value="In Consultation">In Consultation</option>
                <option value="Off Duty">Off Duty</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-[#718096] border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Save</button>
          </div>
        </form>
      </Modal>

      {/* Create Department Modal */}
      <Modal isOpen={deptOpen} onClose={() => setDeptOpen(false)} title="Create Clinic Department" maxWidth="max-w-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!deptForm.name.trim()) return;
            addDepartment(deptForm);
            setDeptOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <input type="text" required placeholder="Department Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          <input type="text" required placeholder="Department Head" value={deptForm.head} onChange={(e) => setDeptForm({ ...deptForm, head: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          <input type="text" placeholder="Rooms / Suites" value={deptForm.rooms} onChange={(e) => setDeptForm({ ...deptForm, rooms: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDeptOpen(false)} className="px-3 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-3 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
