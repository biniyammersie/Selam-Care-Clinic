import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  Stethoscope,
  FileText,
  FlaskConical,
  Pill,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Cross,
  X,
  ClipboardList,
  UserCog,
  ScrollText,
  UserCircle,
  CalendarCheck,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { ROLES } from '../../constants/roles';

const ADMIN_NAV = [
  {
    group: 'Overview',
    items: [{ path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Clinic Operations',
    items: [
      { path: '/patients', label: 'Patient Management', icon: Users },
      { path: '/appointments', label: 'Appointments & Queue', icon: CalendarClock },
      { path: '/billing', label: 'Billing & Payments', icon: CreditCard },
    ],
  },
  {
    group: 'Workforce & Supply',
    items: [
      { path: '/doctors', label: 'Doctors & Staff', icon: Stethoscope },
      { path: '/users', label: 'User Accounts', icon: UserCog },
      { path: '/pharmacy', label: 'Pharmacy & Inventory', icon: Pill },
      { path: '/inventory', label: 'Supplies & Store', icon: Boxes },
    ],
  },
  {
    group: 'Governance & BI',
    items: [
      { path: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
      { path: '/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { path: '/settings', label: 'System Settings', icon: Settings },
    ],
  },
  {
    group: 'Account',
    items: [{ path: '/profile', label: 'My Profile', icon: UserCircle }],
  },
];

const DOCTOR_NAV = [
  {
    group: 'Clinical Overview',
    items: [{ path: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Patient Care',
    items: [
      { path: '/patients', label: 'My Patients', icon: Users },
      { path: '/appointments', label: 'My Appointments & Queue', icon: CalendarClock },
      { path: '/records', label: 'Consultations & EMR', icon: FileText },
      { path: '/laboratory', label: 'Laboratory', icon: FlaskConical },
      { path: '/pharmacy', label: 'Prescriptions & Meds', icon: Pill },
    ],
  },
  {
    group: 'Account',
    items: [{ path: '/profile', label: 'My Profile', icon: UserCircle }],
  },
];

const RECEPTIONIST_NAV = [
  {
    group: 'Front Desk',
    items: [{ path: '/reception/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Reception Workflow',
    items: [
      { path: '/patients', label: 'Patient Management', icon: Users },
      { path: '/appointments', label: 'Appointments & Queue', icon: ClipboardList },
      { path: '/billing', label: 'Billing & Payments', icon: CreditCard },
    ],
  },
  {
    group: 'Account',
    items: [{ path: '/profile', label: 'My Profile', icon: UserCircle }],
  },
];

export const ROLE_NAV_MAP = {
  [ROLES.ADMIN]: ADMIN_NAV,
  [ROLES.DOCTOR]: DOCTOR_NAV,
  [ROLES.RECEPTIONIST]: RECEPTIONIST_NAV,
};

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onLogoutClick,
}) {
  const { currentUser } = useAuth();
  const { clinicSettings } = useClinic();

  const navGroups = ROLE_NAV_MAP[currentUser?.role] || RECEPTIONIST_NAV;

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8E5] select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2E8E5] shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-[#123B35] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Cross className="w-4 h-4 stroke-[2.5]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#253342] truncate">
                {clinicSettings.clinicName}
              </p>
              <p className="text-[11px] text-[#16866F] font-semibold truncate">
                {currentUser?.roleLabel} Portal
              </p>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[#718096] hover:bg-[#EAF5F1]"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-[#718096] hover:text-[#123B35] hover:bg-[#EAF5F1] transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Role-Specific Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {navGroups.map((section) => (
          <div key={section.group} className="space-y-1">
            {(!collapsed || isMobile) && (
              <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#718096]">
                {section.group}
              </p>
            )}
            {section.items.map((item) => {
              const Icon = item.icon || CalendarCheck;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#123B35] text-white shadow-xs'
                        : 'text-[#253342]/80 hover:bg-[#EAF5F1] hover:text-[#123B35]'
                    } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {(!collapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom User Profile & Logout */}
      <div className="p-3 border-t border-[#E2E8E5] shrink-0">
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-[#123B35] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            {currentUser?.avatar || 'US'}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#253342] truncate">
                {currentUser?.name}
              </p>
              <p className="text-[11px] text-[#16866F] font-medium truncate">
                {currentUser?.roleLabel}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onLogoutClick}
          title="Logout"
          className={`mt-2 w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#718096] hover:text-red-700 hover:bg-red-50 transition-colors ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div
          className="fixed top-0 left-0 bottom-0 z-30"
          style={{ width: collapsed ? 76 : 256 }}
        >
          {sidebarContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
