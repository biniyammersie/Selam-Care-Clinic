import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  Stethoscope,
  Wallet,
  UserPlus,
  CalendarPlus,
  ArrowRight,
  Clock,
  AlertTriangle,
  Info,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useClinic } from '../context/ClinicContext';
import { MONTHLY_ANALYTICS, WEEKLY_PATIENTS } from '../data/mockData';
import { formatETB } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import PatientFormModal from '../components/ui/PatientFormModal';
import AppointmentFormModal from '../components/ui/AppointmentFormModal';

const PIE_COLORS = ['#123B35', '#16866F', '#D97706', '#DC2626'];

export default function DashboardPage() {
  const {
    patients,
    appointments,
    queue,
    doctors,
    invoices,
    notifications,
    auditLogs,
    activeRole,
  } = useClinic();

  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [chartRange, setChartRange] = useState('monthly');

  const todayStr = '2026-12-27';
  const todaysAppointments = appointments.filter((a) => a.date === todayStr);
  const waitingCount = queue.filter((q) => q.status === 'Waiting' || q.status === 'Called').length;
  const availableDoctors = doctors.filter(
    (d) => d.status === 'Active' && d.availability !== 'Off Duty'
  ).length;
  const todaysRevenue = invoices
    .filter((inv) => inv.date === todayStr)
    .reduce((sum, inv) => sum + inv.paid, 0);

  const statusCounts = [
    { name: 'Completed', value: appointments.filter((a) => a.status === 'Completed').length },
    { name: 'Scheduled', value: appointments.filter((a) => a.status === 'Scheduled').length },
    { name: 'Pending', value: appointments.filter((a) => a.status === 'Pending').length },
    { name: 'Cancelled', value: appointments.filter((a) => a.status === 'Cancelled').length },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-medium mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16866F]" />
            Active Role: {activeRole} · Sunday, Dec 27, 2026
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#253342]">
            Welcome to Selam Care Clinic ICMS
          </h2>
          <p className="text-sm text-[#718096] mt-1">
            Integrated clinical operations, live patient queue, pharmacy, and ETB revenue overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPatientModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#253342] bg-white border border-[#E2E8E5] rounded-lg hover:bg-[#F7F9FA] transition-colors"
          >
            <UserPlus className="w-4 h-4 text-[#123B35]" />
            Register Patient
          </button>
          <button
            type="button"
            onClick={() => setAptModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] transition-colors shadow-xs"
          >
            <CalendarPlus className="w-4 h-4" />
            New Appointment
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Patients"
          value={patients.length.toLocaleString()}
          delta="+11.2%"
          deltaType="positive"
          subtitle="vs last month"
          icon={Users}
        />
        <StatCard
          title="Waiting / Active Queue"
          value={`${waitingCount} waiting`}
          delta={`${todaysAppointments.length} booked today`}
          deltaType="neutral"
          subtitle="Live flow"
          icon={Activity}
        />
        <StatCard
          title="Available Doctors"
          value={`${availableDoctors} / ${doctors.length}`}
          delta="5 Active Suites"
          deltaType="neutral"
          subtitle="On duty now"
          icon={Stethoscope}
        />
        <StatCard
          title="Today's Revenue"
          value={formatETB(todaysRevenue)}
          delta="+8.4%"
          deltaType="positive"
          subtitle="Collected today"
          icon={Wallet}
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[#253342]">
                {chartRange === 'monthly'
                  ? 'Monthly Revenue Trajectory (ETB)'
                  : 'Weekly Patient Visits (New vs Returning)'}
              </h3>
              <p className="text-xs text-[#718096] mt-0.5">
                {chartRange === 'monthly' ? '6-month clinic performance' : 'Current week outpatient volume'}
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#E2E8E5] p-0.5 bg-[#F7F9FA] self-start">
              <button
                type="button"
                onClick={() => setChartRange('monthly')}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  chartRange === 'monthly' ? 'bg-white text-[#123B35] shadow-2xs' : 'text-[#718096]'
                }`}
              >
                Monthly Revenue
              </button>
              <button
                type="button"
                onClick={() => setChartRange('weekly')}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  chartRange === 'weekly' ? 'bg-white text-[#123B35] shadow-2xs' : 'text-[#718096]'
                }`}
              >
                Weekly Visits
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartRange === 'monthly' ? (
                <AreaChart data={MONTHLY_ANALYTICS}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#123B35" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#123B35" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip formatter={(val) => [formatETB(val), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#123B35" strokeWidth={2.2} fill="url(#revGrad)" />
                </AreaChart>
              ) : (
                <BarChart data={WEEKLY_PATIENTS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="returning" name="Returning" fill="#123B35" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="newPatients" name="New Patients" fill="#16866F" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-col">
          <div>
            <h3 className="text-sm font-semibold text-[#253342]">Appointment Distribution</h3>
            <p className="text-xs text-[#718096] mt-0.5">Status across {appointments.length} bookings</p>
          </div>
          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3}>
                  {statusCounts.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2.5 mt-auto pt-3 border-t border-slate-100">
            {statusCounts.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[#718096]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx] }} />
                  {item.name}
                </span>
                <span className="font-semibold text-[#253342] tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#253342]">Today&apos;s Appointment Schedule</h3>
              <p className="text-xs text-[#718096]">Real-time outpatient queue for {todayStr}</p>
            </div>
            <Link to="/appointments" className="inline-flex items-center gap-1 text-xs font-medium text-[#123B35] hover:underline">
              Live Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Doctor & Dept</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {todaysAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-[#F7F9FA]">
                    <td className="py-3 px-4 font-medium text-[#253342] tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#718096]" />
                        {apt.time}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#253342]">{apt.patientName}</p>
                      <p className="text-[11px] text-[#718096]">{apt.patientId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[#253342]">{apt.doctorName}</p>
                      <p className="text-[11px] text-[#718096]">{apt.department}</p>
                    </td>
                    <td className="py-3 px-4"><Badge status={apt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts & Audit */}
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#253342]">Alerts & Recent Audit</h3>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              {notifications.filter((n) => !n.read).length} unread
            </span>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="p-4 flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${n.type === 'alert' ? 'bg-red-50 text-red-600' : n.type === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-sky-50 text-sky-600'}`}>
                  {n.type === 'info' ? <Info className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#253342]">{n.title}</p>
                  <p className="text-xs text-[#718096] mt-0.5">{n.description}</p>
                </div>
              </div>
            ))}
            {auditLogs.slice(0, 2).map((log) => (
              <div key={log.id} className="px-4 py-3 bg-[#F7F9FA]/60 text-[11px] text-[#718096]">
                <span className="font-semibold text-[#123B35]">{log.time}</span> · {log.action}
              </div>
            ))}
          </div>
        </div>
      </div>

      <PatientFormModal isOpen={patientModalOpen} onClose={() => setPatientModalOpen(false)} />
      <AppointmentFormModal isOpen={aptModalOpen} onClose={() => setAptModalOpen(false)} />
    </div>
  );
}
