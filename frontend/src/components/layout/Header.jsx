import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  Calendar,
  ChevronRight,
  CheckCheck,
  User,
  Shield,
  ChevronDown,
  LogOut,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { DEMO_ACCOUNTS } from '../../constants/roles';
import { ROLE_NAV_MAP } from './Sidebar';

export default function Header({ onMenuClick, onLogoutClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, switchDemoRole } = useAuth();
  const {
    patients,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    addToast,
  } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const navGroups = ROLE_NAV_MAP[currentUser?.role] || [];
  const flatItems = navGroups.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.group }))
  );
  const currentNav = flatItems.find((i) => i.path === location.pathname) || {
    label: 'Workspace',
    group: currentUser?.roleLabel || 'Clinic',
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const matchedPatients = q
    ? patients
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.phone.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E2E8E5] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Breadcrumb & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-[#718096] hover:bg-[#EAF5F1]"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#718096]">
            <span>{currentUser?.roleLabel}</span>
            <ChevronRight className="w-3 h-3" />
            <span>{currentNav.group}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#123B35] font-medium truncate">
              {currentNav.label}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-semibold text-[#253342] truncate">
            {currentNav.label}
          </h1>
        </div>
      </div>

      {/* Right: Search, Date, Notifications, Profile & Demo Role Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block w-56 lg:w-72" ref={searchRef}>
          <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search patient name, ID, phone..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#123B35] focus:bg-white"
          />

          {searchOpen && q && (
            <div className="absolute right-0 left-0 mt-1.5 bg-white border border-[#E2E8E5] rounded-xl shadow-lg overflow-hidden z-40">
              {matchedPatients.length === 0 ? (
                <div className="p-4 text-xs text-[#718096] text-center">
                  No patients found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="p-2 divide-y divide-slate-100">
                  {matchedPatients.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        navigate(`/patients?profile=${p.id}`);
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center gap-2.5 px-2 py-2 text-left rounded-lg hover:bg-[#EAF5F1]"
                    >
                      <User className="w-3.5 h-3.5 text-[#123B35]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#253342] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#718096]">{p.id} · {p.phone}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F9FA] border border-[#E2E8E5] text-xs font-medium text-[#718096] tabular-nums">
          <Calendar className="w-3.5 h-3.5 text-[#123B35]" />
          <span>{formattedDate}</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-lg text-[#718096] hover:bg-[#EAF5F1] hover:text-[#123B35] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E2E8E5] rounded-xl shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E2E8E5] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#253342]">
                  Notifications ({unreadCount})
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#123B35] hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F7F9FA] flex items-start gap-3 ${
                      !n.read ? 'bg-[#EAF5F1]/60' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        n.type === 'alert'
                          ? 'bg-red-500'
                          : n.type === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#253342]">{n.title}</p>
                      <p className="text-xs text-[#718096] mt-0.5">{n.description}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{n.time}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile & Demo Role Switcher Dropdown */}
        <div className="relative pl-2 border-l border-[#E2E8E5]" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-[#F7F9FA] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#123B35] text-white flex items-center justify-center text-xs font-semibold">
              {currentUser?.avatar || 'US'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#253342] leading-tight">
                {currentUser?.name}
              </p>
              <p className="text-[11px] text-[#16866F] font-medium leading-tight">
                {currentUser?.roleLabel}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#718096] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E2E8E5] rounded-xl shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E2E8E5] bg-[#F7F9FA]">
                <p className="text-xs font-semibold text-[#253342] flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#123B35]" />
                  Switch Demo Role
                </p>
                <p className="text-[11px] text-[#718096] mt-0.5">
                  Preview another role&apos;s workspace
                </p>
              </div>
              <div className="p-1.5 space-y-0.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      const nextPath = switchDemoRole(acc.role);
                      setProfileOpen(false);
                      navigate(nextPath, { replace: true });
                      addToast(`Switched demo session to ${acc.roleLabel} (${acc.name}).`);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                      currentUser?.role === acc.role
                        ? 'bg-[#EAF5F1] text-[#123B35] font-semibold'
                        : 'text-[#253342] hover:bg-[#F7F9FA]'
                    }`}
                  >
                    <span>
                      {acc.roleLabel} · <span className="text-[#718096]">{acc.name.split(' ')[0]}</span>
                    </span>
                    {currentUser?.role === acc.role && (
                      <span className="w-2 h-2 rounded-full bg-[#16866F]" />
                    )}
                  </button>
                ))}
              </div>
              <div className="border-t border-[#E2E8E5] p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#253342] hover:bg-[#F7F9FA] flex items-center gap-2"
                >
                  <UserCircle className="w-3.5 h-3.5 text-[#718096]" />
                  My Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogoutClick();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
