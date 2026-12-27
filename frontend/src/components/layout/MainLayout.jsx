import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Modal from '../ui/Modal';
import ToastContainer from '../ui/ToastContainer';
import { useAuth } from '../../context/AuthContext';

export default function MainLayout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9FA] text-[#253342]">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          onLogoutClick={() => setLogoutModalOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Confirm Logout"
        subtitle="End your active clinic session"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-[#718096]">
          You are signed in as{' '}
          <strong className="text-[#253342]">{currentUser?.name}</strong> (
          {currentUser?.roleLabel}). Do you want to log out and return to the login screen?
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setLogoutModalOpen(false)}
            className="px-4 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg hover:bg-[#F7F9FA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmLogout}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </Modal>

      <ToastContainer />
    </div>
  );
}
