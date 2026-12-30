import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cross,
  ArrowRight,
  Users,
  CalendarClock,
  FileText,
  CreditCard,
  Stethoscope,
  Pill,
  BarChart3,
  ShieldCheck,
  Clock,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  UserCog,
  ClipboardList,
  Building2,
  Monitor,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useClinic } from '../context/ClinicContext';
import { DEMO_ACCOUNTS, ROLES } from '../constants/roles';
import Badge from '../components/ui/Badge';

const MODULE_CARDS = [
  {
    title: '01. Patient Registration & ID',
    desc: 'Fast multi-section intake, real-time duplicate detection, QR-code patient cards, and 9-tab profiles.',
    icon: Users,
    roleAccess: 'Admin & Receptionist',
  },
  {
    title: '02. Queue & Appointments',
    desc: '4-column live queue board, double-booking prevention, walk-in QR tickets, and privacy-safe public display.',
    icon: CalendarClock,
    roleAccess: 'All Clinical & Front Desk',
  },
  {
    title: '03. Medical Records & EMR',
    desc: 'Consultation workspace, vital signs with auto-BMI, ICD-10 diagnoses, lab orders, and AI-assisted drafts.',
    icon: FileText,
    roleAccess: 'Doctor & Authorized Oversight',
  },
  {
    title: '04. Billing & ETB Payments',
    desc: 'Multi-item ETB invoicing, Telebirr/CBE Birr/Cash collection, refund approvals, and privacy-safe receipts.',
    icon: CreditCard,
    roleAccess: 'Admin & Receptionist',
  },
  {
    title: '05. Doctors & Staff RBAC',
    desc: 'Specialist schedules, department staffing, leave approvals, and granular role-based access control.',
    icon: Stethoscope,
    roleAccess: 'Administrator',
  },
  {
    title: '06. Pharmacy & FEFO Inventory',
    desc: 'Prescription queue integration, First-Expiry-First-Out dispensing, batch tracking, and low-stock alerts.',
    icon: Pill,
    roleAccess: 'Admin & Doctor (Rx)',
  },
  {
    title: '07. Reports & BI Analytics',
    desc: 'Executive revenue vs. expense charts, doctor workload summaries, custom report builder, and CSV exports.',
    icon: BarChart3,
    roleAccess: 'Administrator',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    role: 'Receptionist',
    title: 'Register & Check-In',
    detail: 'Search or register patient, prevent duplicates, and issue a QR queue ticket.',
  },
  {
    step: '02',
    role: 'Doctor',
    title: 'Consult & Prescribe',
    detail: 'Call next patient, record vitals & ICD-10 diagnosis, order labs, and send Rx.',
  },
  {
    step: '03',
    role: 'Pharmacy & Billing',
    title: 'Dispense & Collect ETB',
    detail: 'FEFO stock deduction on dispensing, ETB payment collection, and receipt print.',
  },
  {
    step: '04',
    role: 'Administrator',
    title: 'Supervise & Analyze',
    detail: 'Monitor live clinic revenue, inventory alerts, staff performance, and audit logs.',
  },
];

const ROLE_ICONS = {
  [ROLES.ADMIN]: UserCog,
  [ROLES.DOCTOR]: Stethoscope,
  [ROLES.RECEPTIONIST]: ClipboardList,
};

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, homeRoute, currentUser, switchDemoRole } = useAuth();
  const { clinicSettings, doctors, departments, queue } = useClinic();
  const [selectedDept, setSelectedDept] = useState('All');

  const activeDoctors = doctors.filter((d) => d.status === 'Active');
  const filteredDoctors =
    selectedDept === 'All'
      ? activeDoctors
      : activeDoctors.filter((d) => d.department === selectedDept);

  const activeQueueCount = queue.filter((q) => q.status !== 'Completed').length;

  const handleLaunchRole = (role) => {
    const target = switchDemoRole(role);
    if (target) navigate(target);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#253342] flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E2E8E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#123B35] text-white flex items-center justify-center shadow-xs">
              <Cross className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#253342] leading-tight">
                {clinicSettings.clinicName}
              </p>
              <p className="text-[11px] text-[#718096] leading-tight">
                {clinicSettings.tagline}
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#718096]">
            <a href="#modules" className="hover:text-[#123B35] transition-colors">
              Platform Modules
            </a>
            <a href="#roles" className="hover:text-[#123B35] transition-colors">
              Role Portals
            </a>
            <a href="#specialists" className="hover:text-[#123B35] transition-colors">
              Departments &amp; Doctors
            </a>
            <a href="#workflow" className="hover:text-[#123B35] transition-colors">
              Clinic Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to={homeRoute}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] transition-colors"
              >
                Open {currentUser?.roleLabel} Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5] transition-colors"
                >
                  Staff Sign In
                </Link>
                <a
                  href="#roles"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] transition-colors"
                >
                  Launch Demo
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-[#E2E8E5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16866F]" />
                Integrated Clinic Management System (ICMS Â· 2027)
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-[#253342] tracking-tight leading-tight">
                Modern Outpatient Care &amp; Role-Based Clinic Operations
              </h1>

              <p className="text-sm sm:text-base text-[#718096] max-w-2xl leading-relaxed">
                {clinicSettings.clinicName} connects front-desk reception, live patient queuing, electronic medical records, FEFO pharmacy dispensing, and ETB financial analytics in one unified healthcare platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={isAuthenticated ? homeRoute : '/login'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#123B35] rounded-xl hover:bg-[#0E2E29] transition-colors"
                >
                  {isAuthenticated ? 'Go to My Dashboard' : 'Sign In to Staff Portal'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#modules"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#253342] bg-[#F7F9FA] border border-[#E2E8E5] rounded-xl hover:bg-[#EAF5F1] transition-colors"
                >
                  Explore 7 Modules
                </a>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-[#E2E8E5]">
                <div>
                  <p className="text-xl font-bold text-[#123B35] tabular-nums">
                    {departments.length}
                  </p>
                  <p className="text-xs text-[#718096]">Clinical Departments</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-[#123B35] tabular-nums">
                    {activeDoctors.length}
                  </p>
                  <p className="text-xs text-[#718096]">Active Specialists</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-[#123B35] tabular-nums">3</p>
                  <p className="text-xs text-[#718096]">RBAC Staff Portals</p>
                </div>
              </div>
            </div>

            {/* Right: Live Clinic Snapshot Card */}
            <div className="lg:col-span-5 bg-[#F7F9FA] border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8E5] pb-3">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#123B35]" />
                  <h2 className="text-sm font-semibold text-[#253342]">
                    Live Clinic Status
                  </h2>
                </div>
                <Badge status="Available">Open Today</Badge>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-xl bg-white border border-[#E2E8E5] flex items-center justify-between">
                  <span className="text-[#718096] flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#16866F]" />
                    Operating Hours
                  </span>
                  <span className="font-semibold text-[#253342]">
                    {clinicSettings.workingHours}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-[#E2E8E5] flex items-center justify-between">
                  <span className="text-[#718096] flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#16866F]" />
                    Active Queue Flow
                  </span>
                  <span className="font-semibold text-[#123B35] tabular-nums">
                    {activeQueueCount} patients in flow
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-[#E2E8E5] flex items-center justify-between">
                  <span className="text-[#718096] flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-[#16866F]" />
                    Location
                  </span>
                  <span className="font-medium text-[#253342] text-right">
                    Bole Medhanialem, Addis Ababa
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[11px] text-[#718096] mb-2 font-medium">
                  Quick Role-Based Demo Access:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleLaunchRole(acc.role)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-[#E2E8E5] hover:border-[#123B35] hover:bg-[#EAF5F1] text-xs font-semibold text-[#123B35] transition-colors"
                    >
                      {acc.roleLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Role-Based Portals */}
        <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#253342]">
              Role-Based Workspaces &amp; Access Control
            </h2>
            <p className="text-xs sm:text-sm text-[#718096] mt-1">
              Every staff member sees only the tools, patient details, and actions authorized for their role.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = ROLE_ICONS[acc.role] || UserCog;
              return (
                <div
                  key={acc.id}
                  className="bg-white border border-[#E2E8E5] rounded-2xl p-6 flex flex-col justify-between hover:border-[#123B35]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#EAF5F1] text-[#123B35] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F7F9FA] border border-[#E2E8E5] text-[11px] font-semibold text-[#253342]">
                        {acc.department}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#253342]">
                      {acc.roleLabel} Portal
                    </h3>
                    <p className="text-xs text-[#16866F] font-medium mt-0.5">
                      Demo User: {acc.name}
                    </p>
                    <p className="text-xs text-[#718096] mt-2.5 leading-relaxed">
                      {acc.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E2E8E5] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#718096]">
                      {acc.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLaunchRole(acc.role)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] transition-colors"
                    >
                      Enter
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7 Integrated System Modules */}
        <section id="modules" className="bg-white border-y border-[#E2E8E5] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-[#253342]">
                All 7 Integrated Clinic Modules
              </h2>
              <p className="text-xs sm:text-sm text-[#718096] mt-1">
                Built on a unified relational data model so patient registration, queuing, EMR, pharmacy, billing, and BI analytics stay synchronized.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MODULE_CARDS.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="p-5 rounded-2xl border border-[#E2E8E5] bg-[#F7F9FA]/50 flex flex-col justify-between hover:border-[#123B35]/40 transition-colors"
                  >
                    <div>
                      <div className="w-9 h-9 rounded-lg bg-[#EAF5F1] text-[#123B35] flex items-center justify-center mb-3">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-semibold text-[#253342]">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[#718096] mt-1.5 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                    <p className="mt-4 pt-3 border-t border-[#E2E8E5] text-[11px] font-medium text-[#16866F]">
                      Access: {mod.roleAccess}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cross-Role Workflow */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#253342]">
              Connected Outpatient Workflow
            </h2>
            <p className="text-xs sm:text-sm text-[#718096] mt-1">
              From front-desk arrival to clinical consultation, pharmacy dispensing, and executive reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((w) => (
              <div
                key={w.step}
                className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#123B35] text-white tabular-nums">
                    Step {w.step}
                  </span>
                  <span className="text-[11px] font-semibold text-[#16866F]">
                    {w.role}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#253342] pt-1">
                  {w.title}
                </h3>
                <p className="text-xs text-[#718096] leading-relaxed">
                  {w.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Specialists & Departments */}
        <section id="specialists" className="bg-white border-t border-[#E2E8E5] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#253342]">
                  Medical Specialists &amp; Departments
                </h2>
                <p className="text-xs sm:text-sm text-[#718096] mt-1">
                  Live specialist directory and suite availability.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...new Set(activeDoctors.map((d) => d.department))].map(
                  (dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedDept === dept
                          ? 'bg-[#123B35] text-white'
                          : 'bg-[#F7F9FA] text-[#718096] border border-[#E2E8E5] hover:text-[#253342]'
                      }`}
                    >
                      {dept}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl border border-[#E2E8E5] bg-[#F7F9FA]/40 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#EAF5F1] text-[#123B35] flex items-center justify-center text-xs font-bold shrink-0">
                      {doc.name
                        .replace('Dr.', '')
                        .trim()
                        .split(' ')
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#253342]">
                        {doc.name}
                      </h3>
                      <p className="text-xs text-[#16866F] font-medium">
                        {doc.specialization}
                      </p>
                      <p className="text-[11px] text-[#718096] mt-1">
                        {doc.room} Â· {doc.schedule}
                      </p>
                    </div>
                  </div>
                  <Badge status={doc.availability} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#123B35] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <p className="font-bold text-sm">{clinicSettings.clinicName}</p>
            <p className="text-white/75 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {clinicSettings.address}
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              {clinicSettings.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              {clinicSettings.email}
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Fictional Demo Data Only
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
