import bcrypt from 'bcryptjs';
import { ROLES } from '../constants/permissions.js';

const hash = (pw) => bcrypt.hashSync(pw, 8);

/**
 * In-memory relational store for Stage 1/2 API verification.
 * Designed to be replaced by MySQL repositories without changing controller contracts.
 */
export const store = {
  users: [
    {
      id: 'USR-ADMIN-01',
      name: 'Dr. Bereket Tilahun',
      email: 'admin@selamclinic.et',
      passwordHash: hash('Admin@2027'),
      role: ROLES.ADMIN,
      department: 'Administration',
      status: 'Active',
    },
    {
      id: 'USR-DOC-01',
      doctorId: 'DOC-201',
      name: 'Dr. Tewodros Kassahun',
      email: 'doctor@selamclinic.et',
      passwordHash: hash('Doctor@2027'),
      role: ROLES.DOCTOR,
      department: 'General Medicine',
      status: 'Active',
    },
    {
      id: 'USR-REC-01',
      name: 'Kalkidan Abebe',
      email: 'reception@selamclinic.et',
      passwordHash: hash('Reception@2027'),
      role: ROLES.RECEPTIONIST,
      department: 'Front Desk',
      status: 'Active',
    },
  ],
  patients: [
    {
      id: 'PAT-1001',
      name: 'Abebe Bikila Tadesse',
      gender: 'Male',
      age: 42,
      dob: '1984-05-14',
      phone: '+251 911 234 567',
      subCity: 'Bole',
      bloodGroup: 'O+',
      allergies: 'Penicillin',
      existingConditions: 'Essential Hypertension',
      registrationDate: '2026-12-01',
      lastVisit: '2026-12-27',
      status: 'Active',
    },
    {
      id: 'PAT-1002',
      name: 'Selamawit Girma Bekele',
      gender: 'Female',
      age: 29,
      dob: '1997-08-22',
      phone: '+251 912 345 678',
      subCity: 'Yeka',
      bloodGroup: 'A+',
      allergies: 'None',
      existingConditions: 'Antenatal Care',
      registrationDate: '2026-12-05',
      lastVisit: '2026-12-27',
      status: 'Active',
    },
    {
      id: 'PAT-1003',
      name: 'Dawit Mekonnen Haile',
      gender: 'Male',
      age: 56,
      dob: '1970-02-11',
      phone: '+251 913 456 789',
      subCity: 'Kirkos',
      bloodGroup: 'B+',
      allergies: 'Sulfa drugs',
      existingConditions: 'Type 2 Diabetes Mellitus',
      registrationDate: '2026-12-10',
      lastVisit: '2026-12-20',
      status: 'Active',
    },
  ],
  doctors: [
    { id: 'DOC-201', name: 'Dr. Tewodros Kassahun', specialization: 'Internal Medicine', department: 'General Medicine', room: 'Suite 101', availability: 'Available', status: 'Active' },
    { id: 'DOC-202', name: 'Dr. Lidya Demissie', specialization: 'Pediatrics', department: 'Pediatrics', room: 'Suite 104', availability: 'In Consultation', status: 'Active' },
    { id: 'DOC-203', name: 'Dr. Biruk Alemayehu', specialization: 'Cardiology', department: 'Cardiology', room: 'Suite 202', availability: 'Available', status: 'Active' },
  ],
  appointments: [
    { id: 'APT-3001', patientId: 'PAT-1001', patientName: 'Abebe Bikila Tadesse', doctorId: 'DOC-201', doctorName: 'Dr. Tewodros Kassahun', department: 'General Medicine', date: '2026-12-27', time: '09:00', type: 'Follow-up', status: 'Completed' },
    { id: 'APT-3004', patientId: 'PAT-1003', patientName: 'Dawit Mekonnen Haile', doctorId: 'DOC-203', doctorName: 'Dr. Biruk Alemayehu', department: 'Cardiology', date: '2026-12-27', time: '11:00', type: 'Diagnostic', status: 'Scheduled' },
  ],
  queue: [
    { id: 'Q-101', queueNumber: 'A-001', patientId: 'PAT-1001', patientName: 'Abebe Bikila Tadesse', department: 'General Medicine', doctorId: 'DOC-201', doctorName: 'Dr. Tewodros Kassahun', room: 'Suite 101', priority: 'Normal', status: 'Waiting', arrivalTime: '08:45' },
    { id: 'Q-104', queueNumber: 'C-001', patientId: 'PAT-1003', patientName: 'Dawit Mekonnen Haile', department: 'Cardiology', doctorId: 'DOC-203', doctorName: 'Dr. Biruk Alemayehu', room: 'Suite 202', priority: 'Urgent', status: 'Called', arrivalTime: '10:35' },
  ],
  medicalRecords: {
    'PAT-1001': {
      vitals: { bp: '132/84 mmHg', heartRate: '74 bpm', temp: '36.7 Â°C', spo2: '98%' },
      diagnoses: [{ id: 'DX-01', date: '2026-12-27', doctor: 'Dr. Tewodros Kassahun', condition: 'Controlled Essential Hypertension', icd10: 'I10', status: 'Finalized', notes: 'Continue Lisinopril 10mg.', amendments: [] }],
      prescriptions: [{ id: 'RX-501', medication: 'Lisinopril 10mg', dosage: '1 tab daily', quantity: 30, status: 'Pending' }],
    },
  },
  labTests: [
    { id: 'LAB-401', patientId: 'PAT-1001', patientName: 'Abebe Bikila Tadesse', testName: 'Lipid Panel', priority: 'Routine', status: 'Completed', result: 'Normal' },
  ],
  medicines: [
    { id: 'MED-01', name: 'Amoxicillin 500mg', category: 'Antibiotic', stock: 420, minStock: 100, unitPrice: 12.5 },
    { id: 'MED-02', name: 'Lisinopril 10mg', category: 'Antihypertensive', stock: 45, minStock: 80, unitPrice: 18.0 },
  ],
  batches: [
    { id: 'BCH-801', medicineName: 'Amoxicillin 500mg', batchNumber: 'AMX-2608A', qty: 420, expiryDate: '2027-08-15', status: 'Valid' },
    { id: 'BCH-802', medicineName: 'Lisinopril 10mg', batchNumber: 'LIS-2505B', qty: 45, expiryDate: '2027-01-20', status: 'Valid' },
  ],
  inventory: [
    { id: 'INV-101', item: 'Nitrile Examination Gloves', category: 'Consumables', quantity: 14, minQuantity: 25, unit: 'Boxes' },
  ],
  invoices: [
    { id: 'INV-2026-081', patientId: 'PAT-1001', patientName: 'Abebe Bikila Tadesse', date: '2026-12-27', total: 3360, paid: 3360, status: 'Paid', method: 'Telebirr' },
    { id: 'INV-2026-083', patientId: 'PAT-1003', patientName: 'Dawit Mekonnen Haile', date: '2026-12-27', total: 3450, paid: 1500, status: 'Partial', method: 'Cash' },
  ],
  cashierShifts: [
    { id: 'SHF-01', cashier: 'Kalkidan Abebe', openedAt: '2026-12-27 08:00', openingBalance: 2000, expectedClosing: 3500, actualClosing: null, status: 'Open' },
  ],
  correctionRequests: [],
  notifications: [
    { id: 'NOTIF-1', title: 'Low Medicine Stock: Lisinopril 10mg', targetRoles: ['admin'], read: false },
  ],
  auditLogs: [],
  settings: {
    clinicName: 'Selam Care Clinic',
    phone: '+251 11 667 8900',
    email: 'info@selamclinic.et',
    address: 'Bole Medhanialem, Addis Ababa, Ethiopia',
    currency: 'ETB',
  },
};

export function addAuditLog(user, action) {
  store.auditLogs.unshift({
    id: `AUD-${Date.now()}`,
    time: new Date().toISOString(),
    actor: user?.name || 'System',
    role: user?.role || 'system',
    action,
  });
}
