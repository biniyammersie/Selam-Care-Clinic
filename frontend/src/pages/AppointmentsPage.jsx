import { useState, useMemo } from 'react';
import {
  Search,
  CalendarPlus,
  List,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Edit3,
  Clock,
  Megaphone,
  Play,
  UserCheck,
  Monitor,
  Printer,
  Users,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { useAuth } from '../context/AuthContext';
import { PERMISSIONS, ROLES } from '../constants/roles';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';
import QRCodeBadge from '../components/ui/QRCodeBadge';
import AppointmentFormModal from '../components/ui/AppointmentFormModal';

const TABS = [
  { id: 'queue', label: 'Live Queue Board' },
  { id: 'walkin', label: 'Walk-in Check-In' },
  { id: 'appointments', label: 'All Appointments & Calendar' },
  { id: 'availability', label: 'Doctor Availability' },
  { id: 'public', label: 'Public Queue Display' },
];

const WEEK_DATES = [
  { date: '2026-12-27', label: 'Sun, Dec 27' },
  { date: '2026-12-28', label: 'Mon, Dec 28' },
  { date: '2026-12-29', label: 'Tue, Dec 29' },
  { date: '2026-12-30', label: 'Wed, Dec 30' },
  { date: '2026-12-31', label: 'Thu, Dec 31' },
];

export default function AppointmentsPage() {
  const {
    appointments,
    queue,
    patients,
    doctors,
    departments,
    updateAppointmentStatus,
    checkInToQueue,
    transitionQueueStatus,
    clinicSettings,
  } = useClinic();

  const { currentUser, can } = useAuth();
  const isDoctor = currentUser?.role === ROLES.DOCTOR;
  const canConsult = can(PERMISSIONS.EDIT_CONSULTATIONS);

  const [activeTab, setActiveTab] = useState('queue');
  const [viewMode, setViewMode] = useState('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApt, setEditingApt] = useState(null);

  // Walk-in registration state
  const [walkinForm, setWalkinForm] = useState({
    patientId: patients[0]?.id || '',
    department: 'General Medicine',
    doctorId: doctors[0]?.id || '',
    priority: 'Normal',
    triageNotes: '',
  });
  const [issuedTicket, setIssuedTicket] = useState(null);

  const scopedQueue = useMemo(() => {
    if (isDoctor && currentUser?.doctorId) {
      return queue.filter((q) => q.doctorId === currentUser.doctorId);
    }
    return queue;
  }, [queue, isDoctor, currentUser]);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      if (isDoctor && currentUser?.doctorId && a.doctorId !== currentUser.doctorId) {
        return false;
      }
      const matchesSearch =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchesDept = deptFilter === 'All' || a.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [appointments, search, statusFilter, deptFilter, isDoctor, currentUser]);

  const queueStats = useMemo(() => {
    const waiting = scopedQueue.filter((q) => q.status === 'Waiting').length;
    const called = scopedQueue.filter((q) => q.status === 'Called').length;
    const consulting = scopedQueue.filter((q) => q.status === 'In Consultation').length;
    const completed = scopedQueue.filter((q) => q.status === 'Completed').length;
    return { total: scopedQueue.length, waiting, called, consulting, completed };
  }, [scopedQueue]);

  const handleWalkinSubmit = (e) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === walkinForm.patientId);
    const doc = doctors.find((d) => d.id === walkinForm.doctorId);
    const entry = checkInToQueue({
      patientId: walkinForm.patientId,
      patientName: pat?.name || 'Unknown',
      department: walkinForm.department,
      doctorId: walkinForm.doctorId,
      doctorName: doc?.name || 'Unassigned',
      room: doc?.room || 'Suite 101',
      visitType: 'Walk-in',
      priority: walkinForm.priority,
      triageNotes: walkinForm.triageNotes,
    });
    if (entry) setIssuedTicket(entry);
  };

  return (
    <div className="space-y-5">
      {/* Module 02 Sub-navigation */}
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
          onClick={() => {
            setEditingApt(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] shrink-0"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          New Appointment
        </button>
      </div>

      {/* TAB 1: LIVE QUEUE BOARD */}
      {activeTab === 'queue' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Waiting" value={queueStats.waiting} subtitle="Est. avg wait 14m" icon={Clock} />
            <StatCard title="Called" value={queueStats.called} subtitle="Proceeding to room" icon={Megaphone} />
            <StatCard title="In Consultation" value={queueStats.consulting} subtitle="Active rooms" icon={Users} />
            <StatCard title="Completed Today" value={queueStats.completed} subtitle={`of ${queueStats.total} checked in`} icon={CheckCircle2} />
          </div>

          {/* 4-Column Live Queue Kanban */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {['Waiting', 'Called', 'In Consultation', 'Completed'].map((col) => {
              const items = scopedQueue.filter((q) => q.status === col);
              return (
                <div
                  key={col}
                  className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="px-4 py-3 bg-[#F7F9FA] border-b border-[#E2E8E5] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#253342]">{col}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E8E5] text-[11px] font-semibold text-[#123B35]">
                      {items.length}
                    </span>
                  </div>
                  <div className="p-3 space-y-3 min-h-[260px]">
                    {items.length === 0 ? (
                      <p className="text-xs text-[#718096] text-center py-8">No patients</p>
                    ) : (
                      items.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-[#E2E8E5] bg-white space-y-2 hover:border-[#123B35]/50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-md bg-[#EAF5F1] text-[#123B35] text-xs font-bold tabular-nums">
                              {item.queueNumber}
                            </span>
                            <Badge status={item.priority} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#253342]">
                              {item.patientName}
                            </p>
                            <p className="text-[11px] text-[#718096]">
                              {item.patientId} · {item.department}
                            </p>
                            <p className="text-[11px] text-[#718096]">
                              {item.doctorName} ({item.room})
                            </p>
                          </div>
                          <div className="text-[11px] text-[#718096] flex justify-between pt-1 border-t border-slate-100">
                            <span>Arrived: {item.arrivalTime}</span>
                            {col === 'Waiting' && (
                              <span className="text-amber-700 font-medium">
                                Est. ~{item.predictedWaitMins}m
                              </span>
                            )}
                          </div>

                          {/* Queue Action Buttons (Doctor Only) */}
                          {canConsult && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {col === 'Waiting' && (
                                <button
                                  type="button"
                                  onClick={() => transitionQueueStatus(item.id, 'Called')}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
                                >
                                  <Megaphone className="w-3 h-3" />
                                  Call Next
                                </button>
                              )}
                              {col === 'Called' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => transitionQueueStatus(item.id, 'In Consultation')}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#16866F] rounded-lg"
                                  >
                                    <Play className="w-3 h-3" />
                                    Start
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => transitionQueueStatus(item.id, 'Waiting')}
                                    className="px-2.5 py-1.5 text-[11px] font-medium text-[#718096] border border-[#E2E8E5] rounded-lg"
                                  >
                                    Return
                                  </button>
                                </>
                              )}
                              {col === 'In Consultation' && (
                                <button
                                  type="button"
                                  onClick={() => transitionQueueStatus(item.id, 'Completed')}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#123B35] rounded-lg"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Complete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: WALK-IN CHECK-IN & PRINTABLE TICKET */}
      {activeTab === 'walkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form
            onSubmit={handleWalkinSubmit}
            className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4"
          >
            <div>
              <h3 className="text-sm font-semibold text-[#253342]">Walk-in Patient Check-In</h3>
              <p className="text-xs text-[#718096]">
                Issue a queue ticket and assign triage priority. Duplicate active entries are prevented.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Select Patient</label>
              <select
                value={walkinForm.patientId}
                onChange={(e) => setWalkinForm({ ...walkinForm, patientId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#253342] mb-1">Department</label>
                <select
                  value={walkinForm.department}
                  onChange={(e) => setWalkinForm({ ...walkinForm, department: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#253342] mb-1">Triage Priority</label>
                <select
                  value={walkinForm.priority}
                  onChange={(e) => setWalkinForm({ ...walkinForm, priority: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Assign Doctor</label>
              <select
                value={walkinForm.doctorId}
                onChange={(e) => setWalkinForm({ ...walkinForm, doctorId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                {doctors.filter((d) => d.status === 'Active').map((d) => (
                  <option key={d.id} value={d.id}>{d.name} — {d.department}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Triage Notes</label>
              <textarea
                rows={2}
                value={walkinForm.triageNotes}
                onChange={(e) => setWalkinForm({ ...walkinForm, triageNotes: e.target.value })}
                placeholder="Chief complaint or initial vitals..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
            >
              <UserCheck className="w-4 h-4" />
              Check In & Generate Queue Ticket
            </button>
          </form>

          {/* Printable Queue Ticket Preview */}
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 flex flex-col items-center justify-center">
            {issuedTicket ? (
              <div className="printable-area w-full max-w-xs border border-dashed border-[#123B35] rounded-2xl p-5 text-center space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#123B35]">
                  {clinicSettings.clinicName}
                </p>
                <p className="text-3xl font-bold text-[#253342] tabular-nums">
                  {issuedTicket.queueNumber}
                </p>
                <Badge status={issuedTicket.priority} />
                <div className="text-xs text-[#718096] space-y-1 pt-2 border-t border-slate-100">
                  <p className="font-semibold text-[#253342]">{issuedTicket.patientName}</p>
                  <p>{issuedTicket.department} · {issuedTicket.room}</p>
                  <p>{issuedTicket.doctorName}</p>
                  <p>Est. Wait (Predicted): ~{issuedTicket.predictedWaitMins} mins</p>
                </div>
                <QRCodeBadge value={issuedTicket.queueNumber} size={72} />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Ticket
                </button>
              </div>
            ) : (
              <p className="text-xs text-[#718096] text-center">
                Submit walk-in check-in to preview printable queue ticket with QR code.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: APPOINTMENTS & CALENDAR */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search patient, doctor, ID..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E8E5] rounded-lg"
              >
                <option value="All">All Statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E8E5] rounded-lg"
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="inline-flex rounded-lg border border-[#E2E8E5] p-0.5 bg-[#F7F9FA]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  viewMode === 'list' ? 'bg-white text-[#123B35] shadow-2xs' : 'text-[#718096]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  viewMode === 'calendar' ? 'bg-white text-[#123B35] shadow-2xs' : 'text-[#718096]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Weekly Calendar
              </button>
            </div>
          </div>

          {viewMode === 'list' ? (
            <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Doctor & Dept</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-[#F7F9FA]">
                        <td className="py-3.5 px-4 font-semibold text-[#123B35] tabular-nums">{apt.id}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#253342]">{apt.patientName}</p>
                          <p className="text-[11px] text-[#718096]">{apt.patientId}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-[#253342] font-medium">{apt.doctorName}</p>
                          <p className="text-[11px] text-[#718096]">{apt.department}</p>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          <p className="text-[#253342] font-medium">{apt.date}</p>
                          <p className="text-[11px] text-[#718096]">{apt.time}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[#718096]">{apt.type}</td>
                        <td className="py-3.5 px-4"><Badge status={apt.status} /></td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {apt.status === 'Scheduled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  checkInToQueue({
                                    patientId: apt.patientId,
                                    patientName: apt.patientName,
                                    department: apt.department,
                                    doctorId: apt.doctorId,
                                    doctorName: apt.doctorName,
                                    visitType: 'Appointment',
                                  })
                                }
                                className="px-2.5 py-1 text-[11px] font-semibold text-[#123B35] bg-[#EAF5F1] rounded-md"
                              >
                                Check-In
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingApt(apt);
                                setModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-[#718096] hover:text-[#123B35] hover:bg-[#EAF5F1]"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {apt.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
              {WEEK_DATES.map((day) => {
                const dayApts = filteredAppointments
                  .filter((a) => a.date === day.date)
                  .sort((a, b) => a.time.localeCompare(b.time));
                return (
                  <div key={day.date} className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden flex flex-col">
                    <div className="px-4 py-3 bg-[#F7F9FA] border-b border-[#E2E8E5] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#253342]">{day.label}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#E2E8E5] text-[#123B35]">
                        {dayApts.length}
                      </span>
                    </div>
                    <div className="p-3 space-y-2.5 min-h-[220px]">
                      {dayApts.map((apt) => (
                        <div
                          key={apt.id}
                          onClick={() => {
                            setEditingApt(apt);
                            setModalOpen(true);
                          }}
                          className="p-3 rounded-xl border border-[#E2E8E5] hover:border-[#123B35] cursor-pointer bg-[#F7F9FA]/50"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#123B35] tabular-nums">{apt.time}</span>
                            <Badge status={apt.status} />
                          </div>
                          <p className="text-xs font-semibold text-[#253342] mt-1 truncate">{apt.patientName}</p>
                          <p className="text-[11px] text-[#718096] truncate">{apt.doctorName}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DOCTOR AVAILABILITY */}
      {activeTab === 'availability' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {doctors.map((doc) => {
            const docQueue = queue.filter((q) => q.doctorId === doc.id && q.status !== 'Completed').length;
            return (
              <div key={doc.id} className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-[#253342]">{doc.name}</h4>
                    <p className="text-xs text-[#16866F] font-medium">{doc.specialization} · {doc.room}</p>
                  </div>
                  <Badge status={doc.availability} />
                </div>
                <div className="text-xs text-[#718096] space-y-1">
                  <p>Schedule: {doc.schedule}</p>
                  <p>Active Queue Load: <strong className="text-[#253342]">{docQueue} patients</strong></p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: PUBLIC QUEUE DISPLAY (PRIVACY-SAFE) */}
      {activeTab === 'public' && (
        <div className="bg-[#123B35] text-white rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <div className="flex items-center gap-3">
              <Monitor className="w-6 h-6 text-[#EAF5F1]" />
              <div>
                <h3 className="text-lg font-bold">{clinicSettings.clinicName} — Waiting Room Display</h3>
                <p className="text-xs text-white/70">
                  Privacy-protected public screen (patient names and confidential details are hidden)
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium">Live Auto-Sync</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Now Calling / In Consultation
              </h4>
              {queue.filter((q) => q.status === 'Called' || q.status === 'In Consultation').map((q) => (
                <div key={q.id} className="p-4 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold tabular-nums">{q.queueNumber}</p>
                    <p className="text-xs text-white/80">{q.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-200">{q.room}</p>
                    <p className="text-xs text-white/70">{q.status}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Next in Queue
              </h4>
              {queue.filter((q) => q.status === 'Waiting').map((q) => (
                <div key={q.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <span className="text-xl font-bold tabular-nums">{q.queueNumber}</span>
                  <span className="text-xs text-white/80">{q.department}</span>
                  <span className="text-xs text-emerald-200">Est. ~{q.predictedWaitMins} min</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <AppointmentFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        appointment={editingApt}
      />
    </div>
  );
}
