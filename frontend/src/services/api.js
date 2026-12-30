import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = sessionStorage.getItem('selam_clinic_jwt');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore storage errors
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('selam_clinic_jwt');
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

export const patientService = {
  getAll: (params) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  archive: (id) => api.patch(`/patients/${id}/archive`),
  merge: (primaryId, duplicateId) =>
    api.post('/patients/merge', { primaryId, duplicateId }),
  requestCorrection: (id, data) =>
    api.post(`/patients/${id}/correction-requests`, data),
};

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  create: (data) => api.post('/appointments', data),
  updateStatus: (id, status) =>
    api.patch(`/appointments/${id}/status`, { status }),
};

export const queueService = {
  getAll: () => api.get('/queue'),
  getPublic: () => api.get('/queue/public'),
  checkIn: (data) => api.post('/queue/check-in', data),
  transition: (id, status) => api.patch(`/queue/${id}/transition`, { status }),
};

export const clinicalService = {
  getRecord: (patientId) => api.get(`/clinical/records/${patientId}`),
  saveVitals: (patientId, data) =>
    api.post(`/clinical/records/${patientId}/vitals`, data),
  saveConsultation: (patientId, data) =>
    api.post(`/clinical/records/${patientId}/consultations`, data),
  amendConsultation: (patientId, dxId, data) =>
    api.post(`/clinical/records/${patientId}/consultations/${dxId}/amend`, data),
  createPrescription: (patientId, data) =>
    api.post(`/clinical/records/${patientId}/prescriptions`, data),
  requestLab: (data) => api.post('/clinical/labs', data),
  updateLab: (id, data) => api.patch(`/clinical/labs/${id}`, data),
};

export const billingService = {
  getInvoices: () => api.get('/billing/invoices'),
  createInvoice: (data) => api.post('/billing/invoices', data),
  recordPayment: (id, data) => api.post(`/billing/invoices/${id}/payments`, data),
  getShifts: () => api.get('/billing/shifts'),
  openShift: (data) => api.post('/billing/shifts/open', data),
  closeShift: (id, data) => api.post(`/billing/shifts/${id}/close`, data),
};

export const pharmacyService = {
  getMedicines: () => api.get('/pharmacy/medicines'),
  dispense: (data) => api.post('/pharmacy/dispense', data),
  getBatches: () => api.get('/pharmacy/batches'),
  getInventory: () => api.get('/pharmacy/inventory'),
};

export const adminService = {
  getDoctors: () => api.get('/admin/doctors'),
  getStaff: () => api.get('/admin/staff'),
  getReports: () => api.get('/admin/reports'),
  getAuditLogs: () => api.get('/admin/audit-logs'),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
};

export default api;
