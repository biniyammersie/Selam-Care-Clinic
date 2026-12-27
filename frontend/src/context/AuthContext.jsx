import { createContext, useContext, useState } from 'react';
import {
  DEMO_ACCOUNTS,
  ROLES,
  ROLE_HOME_ROUTES,
  hasPermission,
} from '../constants/roles';

const STORAGE_KEY = 'selam_clinic_demo_session';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (email, password, remember = false) => {
    const account = DEMO_ACCOUNTS.find(
      (acc) =>
        acc.email.toLowerCase() === email.trim().toLowerCase() &&
        acc.password === password
    );
    if (!account) {
      return {
        success: false,
        message: 'Invalid demo email or password. Use one of the demo accounts below.',
      };
    }
    const sessionUser = {
      id: account.id,
      doctorId: account.doctorId || null,
      role: account.role,
      roleLabel: account.roleLabel,
      name: account.name,
      email: account.email,
      department: account.department,
      avatar: account.avatar,
      isDemo: true,
    };
    setCurrentUser(sessionUser);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      if (remember) {
        localStorage.setItem('selam_clinic_last_email', account.email);
      }
    } catch {
      // ignore storage errors
    }
    return {
      success: true,
      user: sessionUser,
      redirectTo: ROLE_HOME_ROUTES[sessionUser.role] || '/',
    };
  };

  const switchDemoRole = (role) => {
    const account = DEMO_ACCOUNTS.find((acc) => acc.role === role);
    if (!account) return null;
    const sessionUser = {
      id: account.id,
      doctorId: account.doctorId || null,
      role: account.role,
      roleLabel: account.roleLabel,
      name: account.name,
      email: account.email,
      department: account.department,
      avatar: account.avatar,
      isDemo: true,
    };
    setCurrentUser(sessionUser);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
    } catch {
      // ignore
    }
    return ROLE_HOME_ROUTES[role] || '/';
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const can = (permission) => {
    if (!currentUser) return false;
    return hasPermission(currentUser.role, permission);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        role: currentUser?.role || null,
        homeRoute: currentUser ? ROLE_HOME_ROUTES[currentUser.role] : '/login',
        login,
        switchDemoRole,
        logout,
        can,
        ROLES,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
