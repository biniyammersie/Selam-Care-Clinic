export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  RECEPTIONIST: 'receptionist',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.DOCTOR]: 'Doctor',
  [ROLES.RECEPTIONIST]: 'Receptionist',
};

export const ROLE_HOME_ROUTES = {
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.DOCTOR]: '/doctor/dashboard',
  [ROLES.RECEPTIONIST]: '/reception/dashboard',
};

export const DEMO_ACCOUNTS = [
  {
    id: 'USR-ADMIN-01',
    role: ROLES.ADMIN,
    roleLabel: 'Administrator',
    name: 'Dr. Bereket Tilahun',
    email: 'admin@selamclinic.et',
    password: 'Admin@2027',
    department: 'Administration',
    avatar: 'BT',
    description: 'Full clinic supervision, staff, billing, pharmacy, settings & audit logs',
  },
  {
    id: 'USR-DOC-01',
    doctorId: 'DOC-201',
    role: ROLES.DOCTOR,
    roleLabel: 'Doctor',
    name: 'Dr. Tewodros Kassahun',
    email: 'doctor@selamclinic.et',
    password: 'Doctor@2027',
    department: 'General Medicine (Suite 101)',
    avatar: 'TK',
    description: 'Assigned patients, consultations, diagnoses, prescriptions & lab requests',
  },
  {
    id: 'USR-REC-01',
    role: ROLES.RECEPTIONIST,
    roleLabel: 'Receptionist',
    name: 'Kalkidan Abebe',
    email: 'reception@selamclinic.et',
    password: 'Reception@2027',
    department: 'Front Desk & Triage',
    avatar: 'KA',
    description: 'Patient registration, appointments, walk-ins, queue & authorized payments',
  },
];

export const PERMISSIONS = {
  VIEW_ADMIN_DASHBOARD: 'view_admin_dashboard',
  VIEW_DOCTOR_DASHBOARD: 'view_doctor_dashboard',
  VIEW_RECEPTION_DASHBOARD: 'view_reception_dashboard',
  REGISTER_PATIENT: 'register_patient',
  EDIT_PATIENT_DEMOGRAPHICS: 'edit_patient_demographics',
  ARCHIVE_PATIENT: 'archive_patient',
  MERGE_PATIENTS: 'merge_patients',
  VIEW_CLINICAL_HISTORY: 'view_clinical_history',
  EDIT_CONSULTATIONS: 'edit_consultations',
  EDIT_VITALS: 'edit_vitals',
  CREATE_PRESCRIPTIONS: 'create_prescriptions',
  REQUEST_LABS: 'request_labs',
  MANAGE_APPOINTMENTS: 'manage_appointments',
  MANAGE_QUEUE: 'manage_queue',
  CREATE_INVOICE: 'create_invoice',
  COLLECT_PAYMENT: 'collect_payment',
  APPROVE_REFUND: 'approve_refund',
  MANAGE_DOCTORS_STAFF: 'manage_doctors_staff',
  MANAGE_PHARMACY: 'manage_pharmacy',
  VIEW_FINANCIAL_REPORTS: 'view_financial_reports',
  MANAGE_SETTINGS: 'manage_settings',
  VIEW_AUDIT_LOGS: 'view_audit_logs',
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    routes: [
      '/admin/dashboard',
      '/patients',
      '/appointments',
      '/billing',
      '/doctors',
      '/pharmacy',
      '/inventory',
      '/laboratory',
      '/records',
      '/reports',
      '/users',
      '/settings',
      '/audit-logs',
      '/profile',
    ],
    permissions: [
      PERMISSIONS.VIEW_ADMIN_DASHBOARD,
      PERMISSIONS.REGISTER_PATIENT,
      PERMISSIONS.EDIT_PATIENT_DEMOGRAPHICS,
      PERMISSIONS.ARCHIVE_PATIENT,
      PERMISSIONS.MERGE_PATIENTS,
      PERMISSIONS.VIEW_CLINICAL_HISTORY, // Authorized oversight only (no clinical editing)
      PERMISSIONS.MANAGE_APPOINTMENTS,
      PERMISSIONS.MANAGE_QUEUE,
      PERMISSIONS.CREATE_INVOICE,
      PERMISSIONS.COLLECT_PAYMENT,
      PERMISSIONS.APPROVE_REFUND,
      PERMISSIONS.MANAGE_DOCTORS_STAFF,
      PERMISSIONS.MANAGE_PHARMACY,
      PERMISSIONS.VIEW_FINANCIAL_REPORTS,
      PERMISSIONS.MANAGE_SETTINGS,
      PERMISSIONS.VIEW_AUDIT_LOGS,
    ],
  },
  [ROLES.DOCTOR]: {
    routes: [
      '/doctor/dashboard',
      '/patients',
      '/appointments',
      '/records',
      '/laboratory',
      '/pharmacy',
      '/profile',
    ],
    permissions: [
      PERMISSIONS.VIEW_DOCTOR_DASHBOARD,
      PERMISSIONS.VIEW_CLINICAL_HISTORY,
      PERMISSIONS.EDIT_CONSULTATIONS,
      PERMISSIONS.EDIT_VITALS,
      PERMISSIONS.CREATE_PRESCRIPTIONS,
      PERMISSIONS.REQUEST_LABS,
      PERMISSIONS.MANAGE_APPOINTMENTS,
      PERMISSIONS.MANAGE_QUEUE,
    ],
  },
  [ROLES.RECEPTIONIST]: {
    routes: [
      '/reception/dashboard',
      '/patients',
      '/appointments',
      '/billing',
      '/profile',
    ],
    permissions: [
      PERMISSIONS.VIEW_RECEPTION_DASHBOARD,
      PERMISSIONS.REGISTER_PATIENT,
      PERMISSIONS.EDIT_PATIENT_DEMOGRAPHICS,
      PERMISSIONS.MANAGE_APPOINTMENTS,
      PERMISSIONS.MANAGE_QUEUE,
      PERMISSIONS.CREATE_INVOICE,
      PERMISSIONS.COLLECT_PAYMENT,
    ],
  },
};

export function hasPermission(role, permission) {
  const config = ROLE_PERMISSIONS[role];
  if (!config) return false;
  return config.permissions.includes(permission);
}
