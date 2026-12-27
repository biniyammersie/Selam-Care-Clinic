import { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Calendar,
  TrendingUp,
  Users,
  Stethoscope,
  Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useClinic } from '../context/ClinicContext';
import { MONTHLY_ANALYTICS } from '../data/mockData';
import { formatETB, exportToCSV } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import Modal from '../components/ui/Modal';

const TABS = [
  { id: 'executive', label: 'Executive Overview' },
  { id: 'financial', label: 'Revenue & Expense (ETB)' },
  { id: 'clinical', label: 'Doctor & Department Performance' },
  { id: 'builder', label: 'Custom Report Builder' },
];

export default function ReportsPage() {
  const { patients, appointments, doctors, departments, invoices, addToast } =
    useClinic();

  const [activeTab, setActiveTab] = useState('executive');
  const [dateRange, setDateRange] = useState('6m');
  const [exportOpen, setExportOpen] = useState(false);

  // Custom Report Builder state
  const [reportCategory, setReportCategory] = useState('Financial Summary');
  const [reportDept, setReportDept] = useState('All');

  const totalRevenue = MONTHLY_ANALYTICS.reduce((s, m) => s + m.revenue, 0);
  const totalExpenses = MONTHLY_ANALYTICS.reduce((s, m) => s + m.expenses, 0);
  const totalPatients6m = MONTHLY_ANALYTICS.reduce((s, m) => s + m.patients, 0);
  const totalApts6m = MONTHLY_ANALYTICS.reduce((s, m) => s + m.appointments, 0);

  const handleDownloadCSV = () => {
    exportToCSV(
      'selam-clinic-bi-report-2026.csv',
      ['Month', 'New Patients', 'Appointments', 'Revenue (ETB)', 'Expenses (ETB)'],
      MONTHLY_ANALYTICS.map((m) => [m.month, m.patients, m.appointments, m.revenue, m.expenses])
    );
    addToast('Clinic BI report exported as CSV.');
    setExportOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation & Export */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-x-auto">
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

        <div className="flex items-center gap-2 py-2 md:py-0 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F9FA] border border-[#E2E8E5] text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#123B35]" />
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="bg-transparent font-semibold text-[#123B35] focus:outline-none">
              <option value="6m">Jul – Dec 2026</option>
              <option value="3m">Oct – Dec 2026</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="6-Month Revenue" value={formatETB(totalRevenue)} delta="+14.8%" deltaType="positive" icon={Wallet} />
        <StatCard title="Net Margin (6M)" value={formatETB(totalRevenue - totalExpenses)} delta="Actuals" deltaType="positive" icon={TrendingUp} />
        <StatCard title="Registrations (6M)" value={totalPatients6m} delta={`${patients.length} active in Dec`} deltaType="positive" icon={Users} />
        <StatCard title="Appointments (6M)" value={totalApts6m} delta={`${appointments.length} current`} deltaType="neutral" icon={Stethoscope} />
      </div>

      {activeTab === 'executive' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-[#253342]">Revenue vs Expenses (ETB)</h3>
            <p className="text-xs text-[#718096] mb-4">Monthly financial comparison</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_ANALYTICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip formatter={(val) => formatETB(val)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#123B35" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-[#253342]">Patient Registrations & Appointments</h3>
            <p className="text-xs text-[#718096] mb-4">Outpatient demand trajectory</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MONTHLY_ANALYTICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#123B35" strokeWidth={2.2} />
                  <Line type="monotone" dataKey="patients" name="New Patients" stroke="#16866F" strokeWidth={2.2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'financial' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Billed (ETB)</th>
                <th className="py-3 px-4">Collected (ETB)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 px-4 font-semibold text-[#123B35]">{inv.id}</td>
                  <td className="py-3 px-4">{inv.patientName}</td>
                  <td className="py-3 px-4 text-[#718096]">{inv.method}</td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{formatETB(inv.total)}</td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold tabular-nums">{formatETB(inv.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'clinical' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8E5] font-semibold text-sm text-[#253342]">
              Doctor Operational Workload
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-2.5 px-4">Physician</th>
                  <th className="py-2.5 px-4">Patients Seen</th>
                  <th className="py-2.5 px-4">Availability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4 font-semibold text-[#253342]">{d.name}</td>
                    <td className="py-3 px-4 tabular-nums">{d.patientsSeen}</td>
                    <td className="py-3 px-4 text-[#718096]">{d.availability}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8E5] font-semibold text-sm text-[#253342]">
              Department Queue & Staffing
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Avg Wait</th>
                  <th className="py-2.5 px-4">Staff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departments.map((dep) => (
                  <tr key={dep.id}>
                    <td className="py-3 px-4 font-semibold text-[#253342]">{dep.name}</td>
                    <td className="py-3 px-4 tabular-nums">{dep.avgWaitMins} min</td>
                    <td className="py-3 px-4 tabular-nums">{dep.staffCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'builder' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4 max-w-2xl text-xs">
          <h3 className="text-sm font-semibold text-[#253342]">Custom Report Builder</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#253342] mb-1">Report Category</label>
              <select value={reportCategory} onChange={(e) => setReportCategory(e.target.value)} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
                <option value="Financial Summary">Financial Summary (ETB)</option>
                <option value="Patient Volume">Patient Volume & Demographics</option>
                <option value="Pharmacy Consumption">Pharmacy Consumption</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#253342] mb-1">Department Filter</label>
              <select value={reportDept} onChange={(e) => setReportDept(e.target.value)} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
                <option value="All">All Departments</option>
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] flex items-center justify-between">
            <span>Previewing <strong>{reportCategory}</strong> for <strong>{reportDept}</strong></span>
            <button type="button" onClick={handleDownloadCSV} className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">
              Generate & Download CSV
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={exportOpen} onClose={() => setExportOpen(false)} title="Export Analytics Report">
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] flex items-center gap-2 font-semibold text-[#253342]">
            <FileSpreadsheet className="w-4 h-4 text-[#123B35]" />
            selam-clinic-bi-report-2026.csv
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setExportOpen(false)} className="px-4 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="button" onClick={handleDownloadCSV} className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Download CSV</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
