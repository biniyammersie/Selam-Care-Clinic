import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  CalendarClock,
  Stethoscope,
  FlaskConical,
  CheckCircle2,
  Clock,
  Play,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

export default function DoctorDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const {
    appointments,
    queue,
    labTests,
    medicalRecords,
    doctors,
    transitionQueueStatus,
  } = useClinic();

  const myDoctorId = currentUser?.doctorId || 'DOC-201';
  const myProfile = doctors.find((d) => d.id === myDoctorId);
  const todayStr = '2026-12-27';

  const myAppointments = appointments.filter((a) => a.doctorId === myDoctorId);
  const myTodayApts = myAppointments.filter((a) => a.date === todayStr);
  const myQueue = queue.filter((q) => q.doctorId === myDoctorId);
  const waitingForMe = myQueue.filter(
    (q) => q.status === 'Waiting' || q.status === 'Called'
  );
  const inConsultation = myQueue.filter((q) => q.status === 'In Consultation');
  const completedToday = myQueue.filter((q) => q.status === 'Completed');

  const assignedPatientIds = [
    ...new Set([
      ...myAppointments.map((a) => a.patientId),
      ...myQueue.map((q) => q.patientId),
    ]),
  ];

  const myPendingLabs = labTests.filter(
    (l) => l.requestedBy === currentUser?.name && l.status !== 'Completed'
  );

  const recentConsultations = medicalRecords
    .flatMap((rec) =>
      rec.diagnoses
        .filter((dx) => dx.doctor === currentUser?.name)
        .map((dx) => ({ ...dx, patientId: rec.patientId }))
    )
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Doctor Welcome Header */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-semibold mb-2">
            {myProfile?.department || 'General Medicine'} · {myProfile?.room || 'Suite 101'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#253342]">
            Good morning, {currentUser?.name}
          </h2>
          <p className="text-sm text-[#718096] mt-1">
            Your assigned outpatient queue, upcoming appointments, pending lab results, and consultation workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/records"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
          >
            <Stethoscope className="w-4 h-4" />
            Open Consultation Workspace
          </Link>
          <Link
            to="/laboratory"
            className="px-4 py-2.5 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5]"
          >
            Lab Results ({myPendingLabs.length})
          </Link>
        </div>
      </div>

      {/* Doctor KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="My Assigned Patients"
          value={assignedPatientIds.length}
          delta={`${myTodayApts.length} scheduled today`}
          deltaType="neutral"
          icon={Users}
        />
        <StatCard
          title="Waiting for Consultation"
          value={waitingForMe.length}
          delta={`${inConsultation.length} in consultation`}
          deltaType="neutral"
          icon={Clock}
        />
        <StatCard
          title="Completed Today"
          value={completedToday.length}
          delta={`${myProfile?.patientsSeen || 142} total Q4`}
          deltaType="positive"
          icon={CheckCircle2}
        />
        <StatCard
          title="Pending Lab Results"
          value={myPendingLabs.length}
          delta="Ordered by you"
          deltaType={myPendingLabs.length > 0 ? 'negative' : 'positive'}
          icon={FlaskConical}
        />
      </div>

      {/* My Queue & Assigned Appointments */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#253342]">
                My Patient Queue Today
              </h3>
              <p className="text-xs text-[#718096]">
                Patients assigned to {currentUser?.name}
              </p>
            </div>
            <Link
              to="/appointments"
              className="text-xs font-semibold text-[#123B35] hover:underline flex items-center gap-1"
            >
              Full Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {myQueue.length === 0 ? (
              <p className="p-6 text-xs text-[#718096] text-center">
                No patients currently in your queue.
              </p>
            ) : (
              myQueue.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#F7F9FA]"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-[#EAF5F1] text-[#123B35] font-bold tabular-nums">
                      {item.queueNumber}
                    </span>
                    <div>
                      <p className="font-semibold text-[#253342]">{item.patientName}</p>
                      <p className="text-[#718096]">
                        {item.patientId} · Arrived {item.arrivalTime} · {item.triageNotes || item.visitType}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={item.status} />
                    {item.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (item.status === 'Waiting' || item.status === 'Called') {
                            transitionQueueStatus(item.id, 'In Consultation');
                          }
                          navigate(`/records?patient=${item.patientId}`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
                      >
                        <Play className="w-3 h-3" />
                        Consult
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Consultations & Follow-ups */}
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#253342]">
              Recent Consultations
            </h3>
            <CalendarClock className="w-4 h-4 text-[#123B35]" />
          </div>
          <div className="divide-y divide-slate-100 flex-1 text-xs">
            {recentConsultations.map((dx) => (
              <div key={dx.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#253342]">{dx.condition}</span>
                  <span className="text-[#718096] tabular-nums">{dx.date}</span>
                </div>
                <p className="text-[#718096]">Patient: {dx.patientId} · ICD-10: {dx.icd10 || '—'}</p>
                <button
                  type="button"
                  onClick={() => navigate(`/records?patient=${dx.patientId}`)}
                  className="text-[#16866F] font-semibold hover:underline"
                >
                  Open EMR Chart &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
