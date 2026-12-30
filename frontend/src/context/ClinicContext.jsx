import { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_PATIENTS,
  INITIAL_DOCTORS,
  INITIAL_DEPARTMENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_QUEUE,
  INITIAL_MEDICAL_RECORDS,
  INITIAL_LAB_TESTS,
  INITIAL_MEDICINES,
  INITIAL_BATCHES,
  INITIAL_SUPPLIERS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_SERVICE_PRICES,
  INITIAL_EXPENSES,
  INITIAL_REFUNDS,
  INITIAL_INSURANCE_CLAIMS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_USERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
} from '../data/mockData';
import { PERMISSIONS } from '../constants/roles';
import { useAuth } from './AuthContext';

const ClinicContext = createContext(null);

export function ClinicProvider({ children }) {
  const { currentUser, can, switchDemoRole } = useAuth();
  const activeRole = currentUser?.roleLabel || 'Administrator';
  const permissions = {
    canEditPatients: can(PERMISSIONS.EDIT_PATIENT_DEMOGRAPHICS),
    canMergePatients: can(PERMISSIONS.MERGE_PATIENTS),
    canManageQueue: can(PERMISSIONS.MANAGE_QUEUE),
    canWriteConsultation: can(PERMISSIONS.EDIT_CONSULTATIONS),
    canRecordVitals: can(PERMISSIONS.EDIT_VITALS),
    canDispense: can(PERMISSIONS.MANAGE_PHARMACY),
    canCollectPayment: can(PERMISSIONS.COLLECT_PAYMENT),
    canApproveRefund: can(PERMISSIONS.APPROVE_REFUND),
    canManageStaff: can(PERMISSIONS.MANAGE_DOCTORS_STAFF),
    canViewReports: can(PERMISSIONS.VIEW_FINANCIAL_REPORTS),
    canManageUsers: can(PERMISSIONS.MANAGE_DOCTORS_STAFF),
    canViewClinicalHistory: can(PERMISSIONS.VIEW_CLINICAL_HISTORY),
  };

  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [medicalRecords, setMedicalRecords] = useState(INITIAL_MEDICAL_RECORDS);
  const [labTests, setLabTests] = useState(INITIAL_LAB_TESTS);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [batches, setBatches] = useState(INITIAL_BATCHES);
  const [suppliers] = useState(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState(INITIAL_PURCHASE_ORDERS);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [servicePrices, setServicePrices] = useState(INITIAL_SERVICE_PRICES);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [refunds, setRefunds] = useState(INITIAL_REFUNDS);
  const [insuranceClaims, setInsuranceClaims] = useState(INITIAL_INSURANCE_CLAIMS);
  const [leaveRequests, setLeaveRequests] = useState(INITIAL_LEAVE_REQUESTS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [cashierShifts, setCashierShifts] = useState([
    {
      id: 'SHF-01',
      cashier: 'Kalkidan Abebe',
      openedAt: '2026-12-27 08:00',
      closedAt: '',
      openingBalance: 2000,
      cashCollected: 1500,
      digitalCollected: 5110,
      expectedClosing: 3500,
      actualClosing: null,
      variance: 0,
      status: 'Open',
    },
  ]);
  const [correctionRequests, setCorrectionRequests] = useState([
    {
      id: 'COR-01',
      patientId: 'PAT-1006',
      patientName: 'Bethlehem Solomon Worku',
      field: 'Phone Number',
      requestedValue: '+251 916 789 999',
      reason: 'Patient updated primary mobile number',
      status: 'Pending',
      date: '2026-12-27',
    },
  ]);
  const [toasts, setToasts] = useState([]);

  const [clinicSettings, setClinicSettings] = useState({
    clinicName: 'Selam Care Clinic',
    tagline: 'Outpatient & Specialist Medical Center',
    phone: '+251 11 667 8900',
    email: 'info@selamclinic.et',
    address: 'Bole Medhanialem, House No. 412, Addis Ababa, Ethiopia',
    currency: 'ETB',
    workingHours: 'Mon – Sat: 08:00 AM – 06:00 PM',
    taxRate: 0,
    emailAlerts: true,
    lowStockAlerts: true,
    appointmentReminders: true,
  });

  const logAudit = useCallback(
    (action) => {
      const now = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setAuditLogs((prev) => [
        {
          id: `AUD-${Date.now()}`,
          time: now,
          actor: currentUser?.name || 'Demo Staff',
          role: activeRole,
          action,
        },
        ...prev.slice(0, 49),
      ]);
    },
    [activeRole, currentUser]
  );

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // --- Module 01: Patients ---
  const addPatient = (patientData) => {
    const nextNum = 1001 + patients.length;
    const fullName =
      patientData.name ||
      [patientData.firstName, patientData.middleName, patientData.lastName]
        .filter(Boolean)
        .join(' ');
    const newPatient = {
      ...patientData,
      name: fullName,
      id: `PAT-${nextNum}`,
      registrationDate: new Date().toISOString().split('T')[0],
      lastVisit: new Date().toISOString().split('T')[0],
      status: patientData.status || 'Active',
      documents: patientData.documents || [],
    };
    setPatients((prev) => [newPatient, ...prev]);
    logAudit(`Registered patient ${newPatient.name} (${newPatient.id})`);
    addToast(`Patient ${newPatient.name} (${newPatient.id}) registered.`);
    return newPatient;
  };

  const updatePatient = (id, updatedData) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedData } : p))
    );
    logAudit(`Updated patient profile ${id}`);
    addToast(`Patient ${id} profile updated.`);
  };

  const archivePatient = (id) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Archived' } : p))
    );
    logAudit(`Archived patient record ${id}`);
    addToast(`Patient ${id} moved to archive.`);
  };

  const mergePatients = (primaryId, duplicateId) => {
    setPatients((prev) => prev.filter((p) => p.id !== duplicateId));
    logAudit(`Merged duplicate patient ${duplicateId} into ${primaryId}`);
    addToast(`Merged ${duplicateId} into ${primaryId}.`);
  };

  // --- Module 02: Appointments & Live Queue ---
  const addAppointment = (aptData) => {
    // Double-booking validation
    const conflict = appointments.find(
      (a) =>
        a.doctorId === aptData.doctorId &&
        a.date === aptData.date &&
        a.time === aptData.time &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      addToast(
        `Conflict: ${aptData.doctorName} already has an appointment at ${aptData.time} on ${aptData.date}.`,
        'error'
      );
      return null;
    }

    const nextNum = 3001 + appointments.length;
    const newApt = {
      ...aptData,
      id: `APT-${nextNum}`,
      status: aptData.status || 'Scheduled',
    };
    setAppointments((prev) => [newApt, ...prev]);
    logAudit(`Scheduled appointment ${newApt.id} for ${newApt.patientName}`);
    addToast(`Appointment ${newApt.id} scheduled for ${newApt.patientName}.`);
    return newApt;
  };

  const updateAppointment = (id, updatedData) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updatedData } : a))
    );
    logAudit(`Updated appointment ${id}`);
    addToast(`Appointment ${id} updated.`);
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    logAudit(`Marked appointment ${id} as ${status}`);
    addToast(`Appointment ${id} marked as ${status}.`);
  };

  const checkInToQueue = ({
    patientId,
    patientName,
    department,
    doctorId,
    doctorName,
    room = 'Suite 101',
    visitType = 'Walk-in',
    priority = 'Normal',
    triageNotes = '',
  }) => {
    // Prevent duplicate active queue entry
    const active = queue.find(
      (q) =>
        q.patientId === patientId &&
        q.department === department &&
        q.status !== 'Completed' &&
        q.status !== 'Cancelled'
    );
    if (active) {
      addToast(
        `${patientName} is already in the ${department} queue (${active.queueNumber}).`,
        'error'
      );
      return null;
    }
    const prefix = department.charAt(0).toUpperCase();
    const num = String(queue.length + 1).padStart(3, '0');
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newEntry = {
      id: `Q-${101 + queue.length}`,
      queueNumber: `${prefix}-${num}`,
      patientId,
      patientName,
      department,
      doctorId,
      doctorName,
      room,
      visitType,
      priority,
      status: 'Waiting',
      arrivalTime: nowTime,
      calledTime: '',
      startTime: '',
      completedTime: '',
      waitDurationMins: 0,
      predictedWaitMins: queue.filter((q) => q.status === 'Waiting').length * 10 + 8,
      triageNotes,
    };
    setQueue((prev) => [...prev, newEntry]);
    logAudit(`Checked in ${patientName} (${newEntry.queueNumber}) to ${department}`);
    addToast(`Queue ticket ${newEntry.queueNumber} issued for ${patientName}.`);
    return newEntry;
  };

  const transitionQueueStatus = (queueId, nextStatus) => {
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const targetEntry = queue.find((q) => q.id === queueId);
    setQueue((prev) =>
      prev.map((q) => {
        if (q.id !== queueId) return q;
        const updates = { status: nextStatus };
        if (nextStatus === 'Called') updates.calledTime = nowTime;
        if (nextStatus === 'In Consultation') updates.startTime = nowTime;
        if (nextStatus === 'Completed') updates.completedTime = nowTime;
        return { ...q, ...updates };
      })
    );
    if (nextStatus === 'Called' && targetEntry) {
      setNotifications((prev) => [
        {
          id: `NOTIF-${Date.now()}`,
          title: `Doctor Called Patient: ${targetEntry.queueNumber}`,
          description: `${targetEntry.doctorName} called ${targetEntry.patientName} (${targetEntry.patientId}) to ${targetEntry.room}.`,
          time: nowTime,
          type: 'info',
          read: false,
          targetRoles: ['receptionist'],
        },
        ...prev,
      ]);
    }
    logAudit(`Queue ${queueId} transitioned to ${nextStatus}`);
    addToast(`Queue entry updated to ${nextStatus}.`);
  };

  // --- Module 03: Medical Records & Consultation ---
  const addDiagnosis = (patientId, diagnosis) => {
    setMedicalRecords((prev) => {
      const exists = prev.find((r) => r.patientId === patientId);
      const dxEntry = { ...diagnosis, id: `DX-${Date.now()}` };
      if (exists) {
        return prev.map((r) =>
          r.patientId === patientId
            ? { ...r, diagnoses: [dxEntry, ...r.diagnoses] }
            : r
        );
      }
      return [
        ...prev,
        {
          patientId,
          vitals: {
            bp: '120/80 mmHg',
            heartRate: '72 bpm',
            respiratoryRate: '16 /min',
            temp: '36.6 °C',
            weight: '70 kg',
            height: '170 cm',
            spo2: '98%',
          },
          history: [],
          diagnoses: [dxEntry],
          prescriptions: [],
          visits: [],
        },
      ];
    });
    if (diagnosis.status === 'Finalized') {
      const patient = patients.find((p) => p.id === patientId);
      const consultFee = servicePrices[0]?.price || 850;
      const newInv = {
        id: `INV-2026-0${81 + invoices.length}`,
        patientId,
        patientName: patient?.name || patientId,
        department: 'General Medicine',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date().toISOString().split('T')[0],
        items: [{ description: 'Clinical Consultation Fee', qty: 1, price: consultFee }],
        discount: 0,
        total: consultFee,
        paid: 0,
        status: 'Pending',
        method: '—',
        reference: '—',
      };
      setInvoices((prev) => [newInv, ...prev]);
      setNotifications((prev) => [
        {
          id: `NOTIF-${Date.now()}`,
          title: `Consultation Completed: ${patient?.name || patientId}`,
          description: `Pending invoice ${newInv.id} (ETB ${consultFee}) ready for front-desk billing.`,
          time: 'Just now',
          type: 'info',
          read: false,
          targetRoles: ['admin', 'receptionist'],
        },
        ...prev,
      ]);
      logAudit(`Finalized consultation & auto-generated ${newInv.id} for ${patientId}`);
      addToast(`Consultation finalized & invoice ${newInv.id} sent to Billing.`);
    } else {
      logAudit(`Saved clinical consultation draft for ${patientId}`);
      addToast('Clinical consultation draft saved.');
    }
  };

  const amendDiagnosis = (patientId, dxId, amendmentNote, clinician) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setMedicalRecords((prev) =>
      prev.map((r) => {
        if (r.patientId !== patientId) return r;
        return {
          ...r,
          diagnoses: r.diagnoses.map((dx) => {
            if (dx.id !== dxId) return dx;
            const amendments = [
              ...(dx.amendments || []),
              { id: `AMD-${Date.now()}`, date: now, by: clinician, note: amendmentNote },
            ];
            return { ...dx, amendments };
          }),
        };
      })
    );
    logAudit(`Audited amendment added to diagnosis ${dxId} (${patientId})`);
    addToast('Clinical amendment recorded in audit history.');
  };

  const updateVitals = (patientId, vitals) => {
    setMedicalRecords((prev) => {
      const exists = prev.find((r) => r.patientId === patientId);
      if (exists) {
        return prev.map((r) =>
          r.patientId === patientId ? { ...r, vitals: { ...r.vitals, ...vitals } } : r
        );
      }
      return [
        ...prev,
        { patientId, vitals, history: [], diagnoses: [], prescriptions: [], visits: [] },
      ];
    });
    logAudit(`Updated vital signs for ${patientId}`);
    addToast('Vital signs recorded.');
  };

  const addPrescription = (patientId, rxData) => {
    const newRx = {
      ...rxData,
      id: `RX-${500 + Math.floor(Math.random() * 400)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
    };
    setMedicalRecords((prev) => {
      const exists = prev.find((r) => r.patientId === patientId);
      if (exists) {
        return prev.map((r) =>
          r.patientId === patientId
            ? { ...r, prescriptions: [newRx, ...r.prescriptions] }
            : r
        );
      }
      return [
        ...prev,
        {
          patientId,
          vitals: {},
          history: [],
          diagnoses: [],
          prescriptions: [newRx],
          visits: [],
        },
      ];
    });
    logAudit(`Prescribed ${rxData.medication} for ${patientId}`);
    addToast(`Prescription ${newRx.id} sent to Pharmacy.`);
    return newRx;
  };

  // --- Lab Tests ---
  const addLabTest = (testData) => {
    const nextNum = 401 + labTests.length;
    const newTest = {
      ...testData,
      id: `LAB-${nextNum}`,
      requestDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      result: 'Awaiting sample processing',
    };
    setLabTests((prev) => [newTest, ...prev]);
    logAudit(`Ordered lab test ${newTest.testName} (${newTest.id})`);
    addToast(`Lab test ${newTest.id} requested.`);
  };

  const updateLabTest = (id, data) => {
    setLabTests((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...data } : t))
    );
    logAudit(`Updated lab test ${id}`);
    addToast(`Lab test ${id} updated.`);
  };

  // --- Module 06: Pharmacy & Inventory (with FEFO Dispensing) ---
  const addMedicine = (medData) => {
    const nextNum = medicines.length + 1;
    const newMed = { ...medData, id: `MED-0${nextNum}` };
    setMedicines((prev) => [newMed, ...prev]);
    logAudit(`Added medicine ${newMed.name}`);
    addToast(`${newMed.name} added to pharmacy catalog.`);
  };

  const restockMedicine = (id, amount) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, stock: m.stock + Number(amount) } : m
      )
    );
    logAudit(`Restocked medicine ${id} (+${amount})`);
    addToast(`Medicine stock updated (+${amount}).`);
  };

  const dispensePrescription = (patientId, rxId, medicineName, qty = 30) => {
    const med = medicines.find(
      (m) => m.name.toLowerCase() === medicineName.toLowerCase()
    );
    if (med && med.stock < qty) {
      addToast(`Insufficient stock for ${med.name}.`, 'error');
      return false;
    }

    // Check FEFO batch expiration
    const validBatch = batches.find(
      (b) =>
        b.medicineName.toLowerCase() === medicineName.toLowerCase() &&
        b.status !== 'Expired' &&
        b.qty >= qty
    );
    if (med && !validBatch && batches.some((b) => b.medicineName === med.name && b.status === 'Expired')) {
      addToast(`Cannot dispense ${med.name}: available batch is expired.`, 'error');
      return false;
    }

    if (med) {
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === med.id ? { ...m, stock: Math.max(0, m.stock - qty) } : m
        )
      );
    }
    if (validBatch) {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === validBatch.id ? { ...b, qty: Math.max(0, b.qty - qty) } : b
        )
      );
    }

    setMedicalRecords((prev) =>
      prev.map((r) =>
        r.patientId === patientId
          ? {
              ...r,
              prescriptions: r.prescriptions.map((rx) =>
                rx.id === rxId ? { ...rx, status: 'Dispensed' } : rx
              ),
            }
          : r
      )
    );
    logAudit(`Dispensed ${rxId} (${medicineName} x${qty})`);
    addToast(`Prescription ${rxId} dispensed and stock deducted.`);
    return true;
  };

  const addPurchaseOrder = (poData) => {
    const nextNum = 11 + purchaseOrders.length;
    const newPO = {
      ...poData,
      id: `PO-2026-${nextNum}`,
      totalCost: Number(poData.qty) * Number(poData.unitCost),
      status: 'Ordered',
    };
    setPurchaseOrders((prev) => [newPO, ...prev]);
    addToast(`Purchase Order ${newPO.id} created.`);
  };

  const receivePurchaseOrder = (poId) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po || po.status === 'Received') return;
    setPurchaseOrders((prev) =>
      prev.map((p) => (p.id === poId ? { ...p, status: 'Received' } : p))
    );
    const med = medicines.find((m) => m.name === po.item);
    if (med) {
      restockMedicine(med.id, po.qty);
    }
    addToast(`PO ${poId} received into pharmacy stock.`);
  };

  const addInventoryItem = (itemData) => {
    const nextNum = 101 + inventory.length;
    const newItem = {
      ...itemData,
      id: `INV-${nextNum}`,
      lastRestocked: new Date().toISOString().split('T')[0],
    };
    setInventory((prev) => [newItem, ...prev]);
    addToast(`${newItem.item} added to inventory.`);
  };

  const restockInventory = (id, amount) => {
    setInventory((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              quantity: i.quantity + Number(amount),
              lastRestocked: new Date().toISOString().split('T')[0],
            }
          : i
      )
    );
    addToast(`Inventory restocked (+${amount}).`);
  };

  // --- Module 04: Billing & Payments ---
  const addInvoice = (invData) => {
    const nextNum = 81 + invoices.length;
    const newInv = {
      ...invData,
      id: `INV-2026-0${nextNum}`,
      date: new Date().toISOString().split('T')[0],
    };
    setInvoices((prev) => [newInv, ...prev]);
    logAudit(`Created invoice ${newInv.id} for ${newInv.patientName}`);
    addToast(`Invoice ${newInv.id} created.`);
    return newInv;
  };

  const recordPayment = (id, amount, method, reference = '') => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const newPaid = Math.min(inv.total, inv.paid + Number(amount));
        const newStatus = newPaid >= inv.total ? 'Paid' : 'Partial';
        return {
          ...inv,
          paid: newPaid,
          status: newStatus,
          method,
          reference: reference || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        };
      })
    );
    logAudit(`Recorded ${method} payment ETB ${amount} for ${id}`);
    addToast(`Payment recorded for ${id}.`);
  };

  const addExpense = (expData) => {
    setExpenses((prev) => [
      { ...expData, id: `EXP-0${prev.length + 1}`, status: 'Approved' },
      ...prev,
    ]);
    addToast('Expense recorded.');
  };

  const updateRefundStatus = (id, status) => {
    setRefunds((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    logAudit(`Refund ${id} ${status}`);
    addToast(`Refund ${id} marked as ${status}.`);
  };

  // Cashier Shift Management
  const openCashierShift = (openingBalance, cashierName) => {
    const newShift = {
      id: `SHF-0${cashierShifts.length + 1}`,
      cashier: cashierName || currentUser?.name || 'Cashier',
      openedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      closedAt: '',
      openingBalance: Number(openingBalance) || 0,
      cashCollected: 0,
      digitalCollected: 0,
      expectedClosing: Number(openingBalance) || 0,
      actualClosing: null,
      variance: 0,
      status: 'Open',
    };
    setCashierShifts((prev) => [newShift, ...prev]);
    logAudit(`Opened cashier shift ${newShift.id} with ETB ${newShift.openingBalance}`);
    addToast(`Cashier shift ${newShift.id} opened.`);
  };

  const closeCashierShift = (shiftId, actualClosing) => {
    const closedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setCashierShifts((prev) =>
      prev.map((s) => {
        if (s.id !== shiftId) return s;
        const actual = Number(actualClosing) || 0;
        return {
          ...s,
          closedAt,
          actualClosing: actual,
          variance: actual - s.expectedClosing,
          status: 'Pending Approval',
        };
      })
    );
    logAudit(`Closed cashier shift ${shiftId} (actual: ETB ${actualClosing})`);
    addToast(`Shift ${shiftId} closed and submitted for approval.`);
  };

  const approveCashierShift = (shiftId) => {
    setCashierShifts((prev) =>
      prev.map((s) => (s.id === shiftId ? { ...s, status: 'Approved' } : s))
    );
    logAudit(`Approved cashier shift reconciliation ${shiftId}`);
    addToast(`Shift ${shiftId} reconciliation approved.`);
  };

  // Patient Data Correction Requests
  const submitCorrectionRequest = (reqData) => {
    const newReq = {
      ...reqData,
      id: `COR-0${correctionRequests.length + 1}`,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
    };
    setCorrectionRequests((prev) => [newReq, ...prev]);
    logAudit(`Submitted data correction request ${newReq.id} for ${reqData.patientId}`);
    addToast('Patient data correction request submitted.');
  };

  const resolveCorrectionRequest = (reqId, status) => {
    setCorrectionRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status } : r))
    );
    logAudit(`Correction request ${reqId} marked ${status}`);
    addToast(`Correction request ${reqId} ${status.toLowerCase()}.`);
  };

  // --- Module 05: Doctors, Staff, Departments, Leave ---
  const addDoctor = (docData) => {
    const nextNum = 201 + doctors.length;
    const newDoc = {
      ...docData,
      id: `DOC-${nextNum}`,
      patientsSeen: 0,
      rating: 5.0,
    };
    setDoctors((prev) => [newDoc, ...prev]);
    logAudit(`Added staff member ${newDoc.name}`);
    addToast(`${newDoc.name} added to staff directory.`);
  };

  const updateDoctor = (id, updatedData) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updatedData } : d))
    );
    addToast(`Staff profile ${id} updated.`);
  };

  const addDepartment = (deptData) => {
    setDepartments((prev) => [
      ...prev,
      { ...deptData, id: `DEP-0${prev.length + 1}`, staffCount: 1, avgWaitMins: 15 },
    ]);
    addToast(`Department ${deptData.name} created.`);
  };

  const updateLeaveStatus = (id, status) => {
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    addToast(`Leave request ${id} ${status.toLowerCase()}.`);
  };

  // --- Users & Notifications ---
  const addUser = (userData) => {
    const nextNum = users.length + 1;
    setUsers((prev) => [
      { ...userData, id: `USR-0${nextNum}`, lastLogin: 'Never' },
      ...prev,
    ]);
    addToast(`User ${userData.name} created.`);
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
          : u
      )
    );
    addToast('User account status updated.');
  };

  const roleNotifications = notifications.filter(
    (n) => !n.targetRoles || n.targetRoles.includes(currentUser?.role)
  );

  const markAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        !n.targetRoles || n.targetRoles.includes(currentUser?.role)
          ? { ...n, read: true }
          : n
      )
    );
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <ClinicContext.Provider
      value={{
        activeRole,
        setActiveRole: switchDemoRole,
        permissions,
        patients,
        addPatient,
        updatePatient,
        archivePatient,
        mergePatients,
        doctors,
        addDoctor,
        updateDoctor,
        departments,
        addDepartment,
        appointments,
        addAppointment,
        updateAppointment,
        updateAppointmentStatus,
        queue,
        checkInToQueue,
        transitionQueueStatus,
        medicalRecords,
        addDiagnosis,
        amendDiagnosis,
        updateVitals,
        addPrescription,
        labTests,
        addLabTest,
        updateLabTest,
        medicines,
        addMedicine,
        restockMedicine,
        batches,
        suppliers,
        purchaseOrders,
        addPurchaseOrder,
        receivePurchaseOrder,
        dispensePrescription,
        inventory,
        addInventoryItem,
        restockInventory,
        invoices,
        addInvoice,
        recordPayment,
        servicePrices,
        setServicePrices,
        expenses,
        addExpense,
        refunds,
        updateRefundStatus,
        cashierShifts,
        openCashierShift,
        closeCashierShift,
        approveCashierShift,
        correctionRequests,
        submitCorrectionRequest,
        resolveCorrectionRequest,
        insuranceClaims,
        leaveRequests,
        updateLeaveStatus,
        users,
        addUser,
        toggleUserStatus,
        notifications: roleNotifications,
        markAllNotificationsRead,
        markNotificationRead,
        auditLogs,
        clinicSettings,
        setClinicSettings,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}
