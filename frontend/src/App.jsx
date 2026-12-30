import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClinicProvider } from './context/ClinicContext';
import { ROLES } from './constants/roles';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleProtectedRoute from './components/auth/RoleProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import DoctorDashboard from './pages/dashboards/DoctorDashboard';
import ReceptionistDashboard from './pages/dashboards/ReceptionistDashboard';
import PatientsPage from './pages/PatientsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import DoctorsPage from './pages/DoctorsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import LaboratoryPage from './pages/LaboratoryPage';
import PharmacyPage from './pages/PharmacyPage';
import BillingPage from './pages/BillingPage';
import InventoryPage from './pages/InventoryPage';
import ReportsPage from './pages/ReportsPage';
import UserManagementPage from './pages/UserManagementPage';
import SettingsPage from './pages/SettingsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import ProfilePage from './pages/ProfilePage';

function RoleHomeRedirect() {
  const { homeRoute } = useAuth();
  return <Navigate to={homeRoute} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ClinicProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >

              {/* Role-Specific Dashboards */}
              <Route
                path="admin/dashboard"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <AdminDashboard />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="doctor/dashboard"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.DOCTOR]}>
                    <DoctorDashboard />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="reception/dashboard"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]}>
                    <ReceptionistDashboard />
                  </RoleProtectedRoute>
                }
              />

              {/* Shared / Role-Guarded Operational Routes */}
              <Route
                path="patients"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST]}
                  >
                    <PatientsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="appointments"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST]}
                  >
                    <AppointmentsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="records"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR]}>
                    <MedicalRecordsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="laboratory"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR]}>
                    <LaboratoryPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="pharmacy"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR]}>
                    <PharmacyPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="billing"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[ROLES.ADMIN, ROLES.RECEPTIONIST]}
                  >
                    <BillingPage />
                  </RoleProtectedRoute>
                }
              />

              {/* Admin-Only Management Routes */}
              <Route
                path="doctors"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <DoctorsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="inventory"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <InventoryPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="reports"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <ReportsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="users"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <UserManagementPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="audit-logs"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <AuditLogsPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="settings"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <SettingsPage />
                  </RoleProtectedRoute>
                }
              />

              {/* Shared Profile */}
              <Route
                path="profile"
                element={
                  <RoleProtectedRoute
                    allowedRoles={[ROLES.ADMIN, ROLES.DOCTOR, ROLES.RECEPTIONIST]}
                  >
                    <ProfilePage />
                  </RoleProtectedRoute>
                }
              />

              <Route path="*" element={<RoleHomeRedirect />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ClinicProvider>
    </AuthProvider>
  );
}
