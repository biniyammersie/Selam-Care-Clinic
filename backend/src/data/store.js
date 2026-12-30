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
};
export function addAuditLog() {}
