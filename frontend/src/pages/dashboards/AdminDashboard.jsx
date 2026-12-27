import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  Stethoscope,
  Wallet,
  Clock,
  AlertTriangle,
  ScrollText,
  ArrowRight,
  UserCog,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { MONTHLY_ANALYTICS, WEEKLY_PATIENTS } from '../../data/mockData';
import { formatETB } from '../../utils/formatters';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const {
    patients,
    appointments,
    queue,
    doctors,
    users,
    invoices,
    medicines,
    batches,
    auditLogs,
  } = useClinic();

  const todayStr = '2026-12-27';
  const todaysAppointments = appointments.filter((a) => a.date === todayStr);
  const waitingCount = queue.filter((q) => q.status === 'Waiting' || q.status === 'Called').length;
  const todaysRevenue = invoices
    .filter((inv) => inv.date === todayStr)
    .reduce((s, inv) => s + inv.paid, 0);
  const monthlyRevenue = MONTHLY_ANALYTICS[MONTHLY_ANALYTICS.length - 1]?.revenue || 0;
  const pendingPayments = invoices.reduce((s, i) => s + (i.total - i.paid), 0);
  const lowStockMeds = medicines.filter((m) => m.stock <= m.minStock);
  const expiringBatches = batches.filter(
    (b) => b.status === 'Expired' || b.status === 'Expiring Soon'
  );

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-semibold mb-2">
            Administrator Supervision · {todayStr}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#253342]">
            Welcome, {currentUser?.name}
          </h2>
          <p className="text-sm text-[#718096] mt-1">
            Clinic-wide operations, workforce, pharmacy alerts, financial performance, and system audit overview.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/reports"
            className="px-4 py-2 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5]"
          >
            Financial Reports
          </Link>
          <Link
            to="/users"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
          >
            Manage Users &amp; Roles
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Patients"
          value={patients.length}
          delta={`${patients.filter((p) => p.registrationDate === todayStr).length} today`}
          deltaType="positive"
          icon={Users}
        />
        <StatCard
          title="Today's Appointments / Queue"
          value={todaysAppointments.length}
          delta={`${waitingCount} waiting now`}
          deltaType="neutral"
          icon={CalendarCheck}
        />
        <StatCard
          title="Doctors & Employees"
          value={`${doctors.length} Docs · ${users.length} Staff`}
          delta={`${doctors.filter((d) => d.status === 'Active').length} active doctors`}
          deltaType="positive"
          icon={Stethoscope}
        />
        <StatCard
          title="Today's / Monthly Revenue"
          value={formatETB(todaysRevenue)}
          delta={`Monthly: ${formatETB(monthlyRevenue)}`}
          deltaType="positive"
          icon={Wallet}
        />
      </div>

      {/* Secondary Operational & Alert KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pending Payments"
          value={formatETB(pendingPayments)}
          delta={`${invoices.filter((i) => i.status !== 'Paid').length} open invoices`}
          deltaType={pendingPayments > 0 ? 'negative' : 'positive'}
          icon={Clock}
        />
        <StatCard
          title="Low-Stock Medicines"
          value={lowStockMeds.length}
          delta={lowStockMeds.map((m) => m.name).join(', ') || 'All stocked'}
          deltaType={lowStockMeds.length > 0 ? 'negative' : 'positive'}
          icon={AlertTriangle}
        />
        <StatCard
          title="Expiring / Expired Batches"
          value={expiringBatches.length}
          delta="FEFO review required"
          deltaType={expiringBatches.length > 0 ? 'negative' : 'positive'}
          icon={UserCog}
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-[#253342]">Revenue Analytics (ETB)</h3>
          <p className="text-xs text-[#718096] mb-4">6-month clinic collections</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <defs>
                  <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#123B35" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#123B35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(val) => formatETB(val)} />
                <Area type="monotone" dataKey="revenue" stroke="#123B35" strokeWidth={2.2} fill="url(#adminRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-[#253342]">Patient Visit Analytics</h3>
          <p className="text-xs text-[#718096] mb-4">Weekly new vs returning patients</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_PATIENTS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="returning" name="Returning" fill="#123B35" radius={[4, 4, 0, 0]} />
                <Bar dataKey="newPatients" name="New Patients" fill="#16866F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent System Activities & Pharmacy Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#253342] flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-[#123B35]" />
              Recent System Activities (Audit Trail)
            </h3>
            <Link to="/audit-logs" className="text-xs font-semibold text-[#123B35] hover:underline flex items-center gap-1">
              Full Logs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-medium text-[#253342]">{log.action}</p>
                  <p className="text-[11px] text-[#718096]">{log.actor} · {log.role}</p>
                </div>
                <span className="text-[#718096] tabular-nums shrink-0">{log.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#253342]">Pharmacy &amp; Stock Alerts</h3>
            <Link to="/pharmacy" className="text-xs font-semibold text-[#123B35] hover:underline">
              Open Pharmacy
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {lowStockMeds.map((m) => (
              <div key={m.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#253342]">{m.name}</p>
                  <p className="text-[#718096]">Stock: {m.stock} (Min: {m.minStock})</p>
                </div>
                <Badge status="Low Stock" />
              </div>
            ))}
            {expiringBatches.map((b) => (
              <div key={b.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#253342]">{b.medicineName} · Batch {b.batchNumber}</p>
                  <p className="text-[#718096]">Expiry: {b.expiryDate}</p>
                </div>
                <Badge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
