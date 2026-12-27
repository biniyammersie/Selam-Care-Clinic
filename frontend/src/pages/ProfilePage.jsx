import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Building2, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useClinic } from '../context/ClinicContext';
import { DEMO_ACCOUNTS, ROLE_PERMISSIONS } from '../constants/roles';

export default function ProfilePage() {
  const { currentUser, switchDemoRole } = useAuth();
  const { addToast } = useClinic();
  const navigate = useNavigate();

  const perms = ROLE_PERMISSIONS[currentUser?.role]?.permissions || [];

  return (
    <div className="max-w-4xl space-y-5">
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-[#123B35] text-white flex items-center justify-center text-xl font-bold shrink-0">
          {currentUser?.avatar}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#253342]">{currentUser?.name}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF5F1] text-[#123B35] text-xs font-semibold">
              {currentUser?.roleLabel}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#718096]">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {currentUser?.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> {currentUser?.department}
            </span>
          </div>
        </div>
      </div>

      {/* Active Role Permissions */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-semibold text-[#253342] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#16866F]" />
          Authorized Permissions ({perms.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {perms.map((p) => (
            <span
              key={p}
              className="px-2.5 py-1 rounded-lg bg-[#F7F9FA] border border-[#E2E8E5] text-xs font-mono text-[#253342]"
            >
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Quick Role Switcher */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-semibold text-[#253342] flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#123B35]" />
          Demo Role Switcher
        </h3>
        <p className="text-xs text-[#718096]">
          Switch between the three primary roles to verify dashboards, sidebars, and access controls.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => {
                const next = switchDemoRole(acc.role);
                navigate(next, { replace: true });
                addToast(`Switched demo session to ${acc.roleLabel}.`);
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                currentUser?.role === acc.role
                  ? 'border-[#123B35] bg-[#EAF5F1]'
                  : 'border-[#E2E8E5] hover:border-[#123B35]'
              }`}
            >
              <p className="text-xs font-bold text-[#253342]">{acc.roleLabel}</p>
              <p className="text-[11px] text-[#718096] mt-0.5">{acc.name}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
