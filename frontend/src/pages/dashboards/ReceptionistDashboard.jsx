import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  CalendarPlus,
  Users,
  Clock,
  CheckCircle2,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { formatETB } from '../../utils/formatters';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import PatientFormModal from '../../components/ui/PatientFormModal';
import AppointmentFormModal from '../../components/ui/AppointmentFormModal';

export default function ReceptionistDashboard() {
  const { currentUser } = useAuth();
  const {
    patients,
    appointments,
    queue,
    invoices,
    checkInToQueue,
  } = useClinic();

  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [aptModalOpen, setAptModalOpen] = useState(false);

  const todayStr = '2026-12-27';
  const todaysRegistrations = patients.filter((p) => p.registrationDate === todayStr);
  const todaysAppointments = appointments.filter((a) => a.date === todayStr);
  const walkIns = queue.filter((q) => q.visitType === 'Walk-in');
  const waitingPatients = queue.filter((q) => q.status === 'Waiting' || q.status === 'Called');
  const completedVisits = queue.filter((q) => q.status === 'Completed');
  const pendingCheckIns = todaysAppointments.filter((a) => a.status === 'Scheduled' || a.status === 'Pending');
  const pendingPayments = invoices.filter((i) => i.status !== 'Paid');

  return (
    <div className="space-y-6">
      {/* Front-Desk Banner */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-semibold mb-2">
            Front Desk &amp; Reception · {todayStr}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#253342]">
            Welcome, {currentUser?.name}
          </h2>
          <p className="text-sm text-[#718096] mt-1">
            Register patients, manage appointments, issue walk-in queue tickets, and process authorized payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setPatientModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5]"
          >
            <UserPlus className="w-4 h-4" />
            Register Patient
          </button>
          <button
            type="button"
            onClick={() => setAptModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
          >
            <CalendarPlus className="w-4 h-4" />
            Create Appointment
          </button>
        </div>
      </div>

      {/* Front-Desk KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Today's Registrations"
          value={todaysRegistrations.length}
          delta={`${patients.length} total patients`}
          deltaType="positive"
          icon={Users}
        />
        <StatCard
          title="Today's Appointments"
          value={todaysAppointments.length}
          delta={`${pendingCheckIns.length} pending check-in`}
          deltaType="neutral"
          icon={CalendarPlus}
        />
        <StatCard
          title="Waiting / Walk-in Queue"
          value={`${waitingPatients.length} waiting`}
          delta={`${walkIns.length} walk-ins · ${completedVisits.length} completed`}
          deltaType="neutral"
          icon={Clock}
        />
        <StatCard
          title="Pending Payments"
          value={pendingPayments.length}
          delta={formatETB(pendingPayments.reduce((s, i) => s + (i.total - i.paid), 0))}
          deltaType={pendingPayments.length > 0 ? 'negative' : 'positive'}
          icon={CreditCard}
        />
      </div>

      {/* Today's Appointment Check-In Table & Recent Registrations */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#253342]">
                Today&apos;s Appointment Schedule &amp; Check-In
              </h3>
              <p className="text-xs text-[#718096]">
                1-click check-in issues a queue number automatically
              </p>
            </div>
            <Link to="/appointments" className="text-xs font-semibold text-[#123B35] hover:underline flex items-center gap-1">
              Manage Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Doctor &amp; Dept</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todaysAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-[#F7F9FA]">
                    <td className="py-3 px-4 font-semibold tabular-nums">{apt.time}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#253342]">{apt.patientName}</p>
                      <p className="text-[11px] text-[#718096]">{apt.patientId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p>{apt.doctorName}</p>
                      <p className="text-[11px] text-[#718096]">{apt.department}</p>
                    </td>
                    <td className="py-3 px-4"><Badge status={apt.status} /></td>
                    <td className="py-3 px-4 text-right">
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#123B35] rounded-lg"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Check-In
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#253342]">Recent Registrations</h3>
            <Link to="/patients" className="text-xs font-semibold text-[#123B35] hover:underline">
              All Patients
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {patients.slice(0, 5).map((p) => (
              <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#253342]">{p.name}</p>
                  <p className="text-[#718096]">{p.id} · {p.phone}</p>
                </div>
                <span className="text-[#718096] tabular-nums">{p.registrationDate}</span>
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
