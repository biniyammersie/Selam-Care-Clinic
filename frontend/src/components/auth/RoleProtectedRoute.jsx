import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_PERMISSIONS } from '../../constants/roles';

export default function RoleProtectedRoute({ allowedRoles, path, children }) {
  const { currentUser, homeRoute } = useAuth();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const isRoleAllowed = allowedRoles
    ? allowedRoles.includes(currentUser.role)
    : ROLE_PERMISSIONS[currentUser.role]?.routes.includes(path);

  if (!isRoleAllowed) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E8E5] rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
              HTTP 403 · Access Restricted
            </p>
            <h2 className="text-lg font-bold text-[#253342] mt-1">
              Permission Denied for {currentUser.roleLabel}
            </h2>
            <p className="text-xs text-[#718096] mt-2 leading-relaxed">
              Your current role ({currentUser.roleLabel}) does not have authorization to access this module. All unauthorized access attempts are audited.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(homeRoute, { replace: true })}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to {currentUser.roleLabel} Dashboard
          </button>
        </div>
      </div>
    );
  }

  return children;
}
