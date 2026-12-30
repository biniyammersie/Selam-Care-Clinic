import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cross,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Stethoscope,
  ClipboardList,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_ACCOUNTS, ROLES } from '../constants/roles';

const ROLE_ICONS = {
  [ROLES.ADMIN]: UserCog,
  [ROLES.DOCTOR]: Stethoscope,
  [ROLES.RECEPTIONIST]: ClipboardList,
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    () => localStorage.getItem('selam_clinic_last_email') || 'admin@selamclinic.et'
  );
  const [password, setPassword] = useState('Admin@2027');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    const res = login(email, password, remember);
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate(res.redirectTo, { replace: true });
  };

  const handleDemoLogin = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
    const res = login(account.email, account.password, remember);
    if (res.success) {
      navigate(res.redirectTo, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Login Form */}
        <div className="lg:col-span-6 bg-white border border-[#E2E8E5] rounded-2xl p-7 sm:p-9 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#123B35] text-white flex items-center justify-center shadow-xs">
                  <Cross className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[#253342]">
                    Selam Care Clinic
                  </h1>
                  <p className="text-xs text-[#718096]">
                    Role-Based Clinic Management System
                  </p>
                </div>
              </div>
              <Link
                to="/"
                className="text-xs font-semibold text-[#123B35] hover:underline"
              >
                &larr; Clinic Home
              </Link>
            </div>

            <h2 className="text-xl font-bold text-[#253342]">
              Sign in to your workspace
            </h2>
            <p className="text-xs text-[#718096] mt-1">
              Enter your staff credentials or select a demo role to preview its dedicated interface.
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#253342] mb-1.5">
                  Staff Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@selamclinic.et"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E2E8E5] rounded-xl focus:outline-none focus:border-[#123B35]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#253342] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#E2E8E5] rounded-xl focus:outline-none focus:border-[#123B35]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#253342]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#718096] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded accent-[#123B35]"
                  />
                  Remember email on this device
                </label>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#123B35] rounded-xl hover:bg-[#0E2E29] transition-colors"
              >
                Sign In
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E2E8E5] flex items-start gap-2 text-[11px] text-[#718096]">
            <ShieldCheck className="w-4 h-4 text-[#16866F] shrink-0 mt-0.5" />
            <span>
              <strong>Prototype Notice:</strong> Simulated frontend authentication using fictional data for clinic manager demonstration. Server-side JWT &amp; MySQL RBAC will be connected in the backend phase.
            </span>
          </div>
        </div>

        {/* Right: 3 Role-Based Demo Accounts */}
        <div className="lg:col-span-6 bg-[#123B35] text-white rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-medium">
              3 Role-Specific Workspaces
            </span>
            <h3 className="text-xl font-bold mt-3">
              Instant Demo Role Access
            </h3>
            <p className="text-xs text-white/75 mt-1 leading-relaxed">
              Click any role below to sign in and inspect its dedicated dashboard, sidebar navigation, and permission boundaries.
            </p>

            <div className="mt-6 space-y-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = ROLE_ICONS[acc.role] || UserCog;
                return (
                  <div
                    key={acc.id}
                    className="p-4 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#16866F] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {acc.roleLabel}{' '}
                          <span className="text-xs font-normal text-emerald-200">
                            · {acc.name}
                          </span>
                        </p>
                        <p className="text-[11px] text-white/75 mt-0.5">
                          {acc.description}
                        </p>
                        <p className="text-[11px] font-mono text-emerald-200 mt-1">
                          {acc.email} / {acc.password}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDemoLogin(acc)}
                      className="px-3.5 py-2 text-xs font-semibold bg-white text-[#123B35] rounded-lg hover:bg-[#EAF5F1] transition-colors shrink-0"
                    >
                      Enter as {acc.roleLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-white/60 mt-6">
            Each role enforces separate route guards, action permissions, and clinical privacy boundaries.
          </p>
        </div>
      </div>
    </div>
  );
}
