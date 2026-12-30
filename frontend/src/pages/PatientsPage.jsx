import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Users,
  Eye,
  Edit3,
  Archive,
  Download,
  AlertTriangle,
  CheckCircle2,
  GitMerge,
  FileUp,
  Languages,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useClinic } from '../context/ClinicContext';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants/roles';
import { MONTHLY_ANALYTICS } from '../data/mockData';
import { calculateAge, exportToCSV, formatETB } from '../utils/formatters';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';
import Pagination from '../components/ui/Pagination';
import QRCodeBadge from '../components/ui/QRCodeBadge';
import PatientFormModal from '../components/ui/PatientFormModal';

const TABS = [
  { id: 'overview', label: 'Patient Overview' },
  { id: 'all', label: 'All Patients' },
  { id: 'register', label: 'Register New Patient' },
  { id: 'duplicates', label: 'Duplicate Review' },
  { id: 'archived', label: 'Archived Patients' },
];

const PROFILE_TABS = [
  'Overview',
  'Visits',
  'Medical History',
  'Diagnoses',
  'Prescriptions',
  'Laboratory Results',
  'Appointments',
  'Documents',
  'Billing History',
];

export default function PatientsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    patients,
    appointments,
    medicalRecords,
    labTests,
    invoices,
    permissions,
    addPatient,
    updatePatient,
    archivePatient,
    mergePatients,
    correctionRequests,
    resolveCorrectionRequest,
    addToast,
  } = useClinic();

  const { currentUser } = useAuth();
  const isDoctor = currentUser?.role === ROLES.DOCTOR;

  const [activeTab, setActiveTab] = useState('all');
  const [selectedProfileId, setSelectedProfileId] = useState(
    searchParams.get('profile') || null
  );
  const [profileTab, setProfileTab] = useState('Overview');
  const [lang, setLang] = useState('EN');

  // Directory filters & sorting
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortField, setSortField] = useState('registrationDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  // Edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const INITIAL_REG_FORM = {
    firstName: '',
    middleName: '',
    lastName: '',
    gender: 'Female',
    dob: '',
    maritalStatus: 'Single',
    nationality: 'Ethiopian',
    phone: '',
    altPhone: '',
    email: '',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    subCity: 'Bole',
    address: '',
    emergencyContact: '',
    emergencyRelation: 'Spouse',
    allergies: 'None',
    existingConditions: '',
    medicalNotes: '',
    bloodGroup: 'Unknown',
    category: 'Standard',
    preferredLanguage: 'Amharic',
    consentSigned: true,
  };

  // Multi-section Registration Form state
  const [regForm, setRegForm] = useState(INITIAL_REG_FORM);
  const [regErrors, setRegErrors] = useState({});
  const [createdPatient, setCreatedPatient] = useState(null);
  const [docName, setDocName] = useState('');

  useEffect(() => {
    const pId = searchParams.get('profile');
    if (pId) {
      setSelectedProfileId(pId);
    }
  }, [searchParams]);

  // Duplicate detection on registration form
  const potentialDuplicates = useMemo(() => {
    const fn = regForm.firstName.trim().toLowerCase();
    const ln = regForm.lastName.trim().toLowerCase();
    const ph = regForm.phone.replace(/\s+/g, '');
    if (!fn && !ph) return [];
    return patients.filter((p) => {
      const pName = p.name.toLowerCase();
      const pPhone = p.phone.replace(/\s+/g, '');
      const nameMatch = fn.length >= 3 && pName.includes(fn) && (!ln || pName.includes(ln));
      const phoneMatch = ph.length >= 6 && pPhone.includes(ph);
      return nameMatch || phoneMatch;
    });
  }, [regForm.firstName, regForm.lastName, regForm.phone, patients]);

  // Existing duplicate pairs for Review tab
  const duplicatePairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < patients.length; i++) {
      for (let j = i + 1; j < patients.length; j++) {
        const a = patients[i];
        const b = patients[j];
        if (
          a.lastName?.toLowerCase() === b.lastName?.toLowerCase() &&
          a.gender === b.gender &&
          a.subCity === b.subCity
        ) {
          pairs.push({ primary: a, duplicate: b, reason: 'Same Last Name, Gender & Sub-city' });
        }
      }
    }
    return pairs.slice(0, 3);
  }, [patients]);

  const activePatients = useMemo(
    () => patients.filter((p) => p.status !== 'Archived'),
    [patients]
  );
  const archivedPatients = useMemo(
    () => patients.filter((p) => p.status === 'Archived'),
    [patients]
  );

  const filteredDirectory = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = activePatients.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q);
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesDate = !dateFilter || p.registrationDate === dateFilter;
      return matchesSearch && matchesGender && matchesStatus && matchesDate;
    });

    return [...list].sort((a, b) => {
      const valA = a[sortField] ?? '';
      const valB = b[sortField] ?? '';
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [activePatients, search, genderFilter, statusFilter, dateFilter, sortField, sortAsc]);

  const paginatedDirectory = useMemo(() => {
    const start = (page - 1) * 7;
    return filteredDirectory.slice(start, start + 7);
  }, [filteredDirectory, page]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleRegSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!regForm.firstName.trim()) errs.firstName = 'First name is required.';
    if (!regForm.lastName.trim()) errs.lastName = 'Last name is required.';
    if (!regForm.phone.trim() || regForm.phone.length < 9)
      errs.phone = 'Valid phone number is required.';
    setRegErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const age = regForm.dob ? calculateAge(regForm.dob) : 30;
    const newPat = addPatient({
      ...regForm,
      age,
      name: [regForm.firstName, regForm.middleName, regForm.lastName]
        .filter(Boolean)
        .join(' '),
    });
    setCreatedPatient(newPat);
    setRegForm(INITIAL_REG_FORM);
  };

  const selectedProfile = patients.find((p) => p.id === selectedProfileId);
  const profileRecord = selectedProfile
    ? medicalRecords.find((r) => r.patientId === selectedProfile.id)
    : null;
  const profileLabs = selectedProfile
    ? labTests.filter((t) => t.patientId === selectedProfile.id)
    : [];
  const profileApts = selectedProfile
    ? appointments.filter((a) => a.patientId === selectedProfile.id)
    : [];
  const profileInvoices = selectedProfile
    ? invoices.filter((i) => i.patientId === selectedProfile.id)
    : [];

  // If viewing a specific Patient Profile
  if (selectedProfile) {
    const visibleMainTabs = TABS.filter((t) => {
    if (t.id === 'register') return permissions.canEditPatients;
    if (t.id === 'duplicates' || t.id === 'archived') return permissions.canMergePatients;
    return true;
  });

  const visibleProfileTabs = PROFILE_TABS.filter((t) => {
    const clinicalTabs = ['Medical History', 'Diagnoses', 'Prescriptions', 'Laboratory Results'];
    if (clinicalTabs.includes(t)) return permissions.canViewClinicalHistory;
    return true;
  });

  return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedProfileId(null)}
            className="text-xs font-semibold text-[#123B35] hover:underline"
          >
            &larr; Back to Patient Directory
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === 'EN' ? 'AM' : 'EN')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E2E8E5] rounded-lg hover:bg-[#EAF5F1]"
          >
            <Languages className="w-3.5 h-3.5 text-[#123B35]" />
            {lang === 'EN' ? 'English / አማርኛ' : 'አማርኛ / English'}
          </button>
        </div>

        {/* Profile Header */}
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#123B35] text-white flex items-center justify-center text-lg font-bold shrink-0">
              {selectedProfile.name
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-[#253342]">
                  {selectedProfile.name}
                </h2>
                <Badge status={selectedProfile.status} />
                <span className="px-2 py-0.5 rounded-md bg-[#EAF5F1] text-[#123B35] text-xs font-semibold">
                  {selectedProfile.category || 'Standard'}
                </span>
              </div>
              <p className="text-xs text-[#718096] mt-1">
                {selectedProfile.id} · {selectedProfile.gender}, {selectedProfile.age} yrs
                {permissions.canViewClinicalHistory && (
                  <> · Blood: <strong className="text-[#253342]">{selectedProfile.bloodGroup}</strong></>
                )}
                {' '}· Registered: {selectedProfile.registrationDate}
              </p>
              <p className="text-xs text-[#718096] mt-0.5">
                {selectedProfile.phone} · {selectedProfile.address}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <QRCodeBadge value={selectedProfile.id} size={64} />
            {permissions.canEditPatients && (
              <button
                type="button"
                onClick={() => {
                  setEditingPatient(selectedProfile);
                  setEditModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* 9 Profile Tabs */}
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-4 border-b border-[#E2E8E5] flex items-center gap-1 overflow-x-auto">
            {visibleProfileTabs.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setProfileTab(t)}
                className={`px-3.5 py-3 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                  profileTab === t
                    ? 'border-[#123B35] text-[#123B35] font-semibold'
                    : 'border-transparent text-[#718096] hover:text-[#253342]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-6 text-xs">
            {profileTab === 'Overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <h4 className="font-semibold text-[#253342] uppercase tracking-wider text-[11px]">
                    {lang === 'EN' ? 'Demographics & Emergency' : 'የታካሚ መረጃ እና የአደጋ ጊዜ ተጠሪ'}
                  </h4>
                  <div className="p-4 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] space-y-2">
                    <p><span className="text-[#718096]">DOB:</span> {selectedProfile.dob || '—'}</p>
                    {permissions.canViewClinicalHistory && (
                      <>
                        <p><span className="text-[#718096]">Allergies:</span> <span className="font-semibold text-amber-700">{selectedProfile.allergies}</span></p>
                        <p><span className="text-[#718096]">Conditions:</span> {selectedProfile.existingConditions || 'None reported'}</p>
                      </>
                    )}
                    <p><span className="text-[#718096]">Preferred Language:</span> {selectedProfile.preferredLanguage || 'Amharic'}</p>
                    <p><span className="text-[#718096]">Emergency Contact:</span> {selectedProfile.emergencyContact || '—'}</p>
                    <p><span className="text-[#718096]">Digital Consent:</span> {selectedProfile.consentSigned ? 'Signed & Verified' : 'Pending Signature'}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold text-[#253342] uppercase tracking-wider text-[11px]">
                    {lang === 'EN' ? 'Activity Timeline' : 'የቅርብ ጊዜ እንቅስቃሴዎች'}
                  </h4>
                  <div className="space-y-2">
                    {(profileRecord?.visits || []).slice(0, 4).map((v, i) => (
                      <div key={i} className="p-3 rounded-xl border border-[#E2E8E5] flex justify-between">
                        <div>
                          <p className="font-semibold text-[#253342]">
                            {permissions.canViewClinicalHistory ? v.reason : `${v.department} Visit`}
                          </p>
                          <p className="text-[#718096]">{v.department} · {v.doctor}</p>
                        </div>
                        <span className="text-[#718096] tabular-nums">{v.date}</span>
                      </div>
                    ))}
                    {(!profileRecord?.visits || profileRecord.visits.length === 0) && (
                      <p className="text-[#718096]">No recorded visits yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {profileTab === 'Visits' && (
              <div className="space-y-2">
                {(profileRecord?.visits || []).map((v, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between">
                    <div>
                      <p className="font-semibold text-[#253342]">{v.reason}</p>
                      <p className="text-[#718096]">{v.department} · {v.doctor}</p>
                    </div>
                    <span className="tabular-nums text-[#718096]">{v.date}</span>
                  </div>
                ))}
                {(!profileRecord?.visits?.length) && <p className="text-[#718096]">No visits logged.</p>}
              </div>
            )}

            {profileTab === 'Medical History' && (
              <ul className="list-disc list-inside space-y-2 text-[#253342]">
                {(profileRecord?.history || ['No chronic medical history recorded.']).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}

            {profileTab === 'Diagnoses' && (
              <div className="space-y-3">
                {(profileRecord?.diagnoses || []).map((dx) => (
                  <div key={dx.id} className="p-4 rounded-xl border border-[#E2E8E5]">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#253342]">{dx.condition} ({dx.icd10})</span>
                      <span className="text-[#718096] tabular-nums">{dx.date}</span>
                    </div>
                    <p className="text-[#718096] mt-1">{dx.notes}</p>
                  </div>
                ))}
                {(!profileRecord?.diagnoses?.length) && <p className="text-[#718096]">No diagnoses recorded.</p>}
              </div>
            )}

            {profileTab === 'Prescriptions' && (
              <div className="space-y-2">
                {(profileRecord?.prescriptions || []).map((rx) => (
                  <div key={rx.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#253342]">{rx.medication}</p>
                      <p className="text-[#718096]">{rx.dosage} · {rx.duration}</p>
                    </div>
                    <Badge status={rx.status} />
                  </div>
                ))}
                {(!profileRecord?.prescriptions?.length) && <p className="text-[#718096]">No prescriptions recorded.</p>}
              </div>
            )}

            {profileTab === 'Laboratory Results' && (
              <div className="space-y-2">
                {profileLabs.map((l) => (
                  <div key={l.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#253342]">{l.testName}</p>
                      <p className="text-[#718096]">{l.result}</p>
                    </div>
                    <Badge status={l.status} />
                  </div>
                ))}
                {profileLabs.length === 0 && <p className="text-[#718096]">No lab tests found.</p>}
              </div>
            )}

            {profileTab === 'Appointments' && (
              <div className="space-y-2">
                {profileApts.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#253342]">{a.department} — {a.doctorName}</p>
                      <p className="text-[#718096]">{a.date} at {a.time} ({a.type})</p>
                    </div>
                    <Badge status={a.status} />
                  </div>
                ))}
                {profileApts.length === 0 && <p className="text-[#718096]">No appointments found.</p>}
              </div>
            )}

            {profileTab === 'Documents' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="Document title (e.g. Referral_Letter.pdf)"
                    className="flex-1 max-w-sm px-3 py-2 border border-[#E2E8E5] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!docName.trim()) return;
                      const nextDocs = [
                        ...(selectedProfile.documents || []),
                        { id: `DOC-${Date.now()}`, name: docName, type: 'Uploaded', date: '2026-12-27' },
                      ];
                      updatePatient(selectedProfile.id, { documents: nextDocs });
                      setDocName('');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#123B35] text-white rounded-lg font-medium"
                  >
                    <FileUp className="w-4 h-4" />
                    Attach Document
                  </button>
                </div>
                <div className="space-y-2">
                  {(selectedProfile.documents || []).map((d) => (
                    <div key={d.id} className="p-3 rounded-xl border border-[#E2E8E5] flex justify-between">
                      <span className="font-medium text-[#253342]">{d.name}</span>
                      <span className="text-[#718096]">{d.type} · {d.date}</span>
                    </div>
                  ))}
                  {(!selectedProfile.documents?.length) && <p className="text-[#718096]">No documents attached.</p>}
                </div>
              </div>
            )}

            {profileTab === 'Billing History' && (
              <div className="space-y-2">
                {profileInvoices.map((inv) => (
                  <div key={inv.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#253342]">{inv.id} · {inv.date}</p>
                      <p className="text-[#718096]">Total: {formatETB(inv.total)} · Paid: {formatETB(inv.paid)}</p>
                    </div>
                    <Badge status={inv.status} />
                  </div>
                ))}
                {profileInvoices.length === 0 && <p className="text-[#718096]">No invoices on record.</p>}
              </div>
            )}
          </div>
        </div>

        <PatientFormModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          patient={editingPatient}
        />
      </div>
    );
  }

  const visibleMainTabs = TABS.filter((t) => {
    if (t.id === 'register') return permissions.canEditPatients;
    if (t.id === 'duplicates' || t.id === 'archived') return permissions.canMergePatients;
    return true;
  });

  const visibleProfileTabs = PROFILE_TABS.filter((t) => {
    const clinicalTabs = ['Medical History', 'Diagnoses', 'Prescriptions', 'Laboratory Results'];
    if (clinicalTabs.includes(t)) return permissions.canViewClinicalHistory;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Module 01 Sub-navigation Tabs */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl px-4 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-1">
          {visibleMainTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setCreatedPatient(null);
              }}
              className={`px-3.5 py-3.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'border-[#123B35] text-[#123B35] font-semibold'
                  : 'border-transparent text-[#718096] hover:text-[#253342]'
              }`}
            >
              {t.label}
              {t.id === 'duplicates' && duplicatePairs.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
                  {duplicatePairs.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {permissions.canEditPatients && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('register');
              setCreatedPatient(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register Patient
          </button>
        )}
      </div>

      {/* TAB 1: PATIENT OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Total Registered" value={patients.length} delta="+11.2%" deltaType="positive" icon={Users} />
            <StatCard title="New This Month" value={patients.filter((p) => p.registrationDate.startsWith('2026-12')).length} delta="Dec 2026" deltaType="positive" icon={UserPlus} />
            <StatCard title="Active Patients" value={activePatients.filter((p) => p.status === 'Active').length} delta="Verified profiles" deltaType="neutral" icon={CheckCircle2} />
            <StatCard title="Potential Duplicates" value={duplicatePairs.length} delta="Awaiting review" deltaType={duplicatePairs.length > 0 ? 'negative' : 'positive'} icon={AlertTriangle} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-[#253342]">Monthly Patient Registration Trend</h3>
              <p className="text-xs text-[#718096] mb-4">New registrations Jul – Dec 2026</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_ANALYTICS}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: '#718096' }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="patients" name="New Patients" fill="#123B35" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-[#253342] mb-3">Recently Registered</h3>
              <div className="space-y-2.5">
                {patients.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProfileId(p.id)}
                    className="w-full text-left p-2.5 rounded-xl border border-[#E2E8E5] hover:border-[#123B35] flex items-center justify-between transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#253342] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#718096]">{p.id} · {p.gender}, {p.age}y</p>
                    </div>
                    <Badge status={p.status} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL PATIENTS DIRECTORY */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID, name, or phone..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#123B35] focus:bg-white"
                />
              </div>

              <select
                value={genderFilter}
                onChange={(e) => {
                  setGenderFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg"
              >
                <option value="All">All Genders</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              {!isDoctor && (
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setPage(1);
                  }}
                  className="px-3 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg"
                />
              )}
            </div>

            {!isDoctor && (
              <button
                type="button"
                onClick={() => {
                  exportToCSV(
                    'patients-directory.csv',
                    ['Patient ID', 'Name', 'Gender', 'Age', 'Phone', 'Registration Date', 'Status'],
                    filteredDirectory.map((p) => [p.id, p.name, p.gender, p.age, p.phone, p.registrationDate, p.status])
                  );
                  addToast('Authorized patient list exported to CSV.');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5]"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                    <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('id')}>
                      <span className="inline-flex items-center gap-1">ID <ArrowUpDown className="w-3 h-3" /></span>
                    </th>
                    <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('name')}>
                      <span className="inline-flex items-center gap-1">Patient Name <ArrowUpDown className="w-3 h-3" /></span>
                    </th>
                    <th className="py-3 px-4">Gender / Age</th>
                    {!isDoctor && (
                      <>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('registrationDate')}>
                          <span className="inline-flex items-center gap-1">Registered <ArrowUpDown className="w-3 h-3" /></span>
                        </th>
                        <th className="py-3 px-4">Last Visit</th>
                      </>
                    )}
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedDirectory.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F7F9FA]">
                      <td className="py-3.5 px-4 font-semibold text-[#123B35] tabular-nums">
                        {p.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setSelectedProfileId(p.id)}
                          className="font-semibold text-[#253342] hover:text-[#16866F] text-left"
                        >
                          {p.name}
                        </button>
                        <p className="text-[11px] text-[#718096]">
                          {p.category || 'Standard'}
                          {permissions.canViewClinicalHistory ? ` · Blood: ${p.bloodGroup}` : ` · ${p.subCity || 'Addis Ababa'}`}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#253342]">
                        {p.gender} · {p.age} yrs
                      </td>
                      {!isDoctor && (
                        <>
                          <td className="py-3.5 px-4 tabular-nums text-[#253342]">{p.phone}</td>
                          <td className="py-3.5 px-4 tabular-nums text-[#718096]">{p.registrationDate}</td>
                          <td className="py-3.5 px-4 tabular-nums text-[#718096]">{p.lastVisit || p.registrationDate}</td>
                        </>
                      )}
                      <td className="py-3.5 px-4"><Badge status={p.status} /></td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedProfileId(p.id)}
                            title="View Full Profile"
                            className="p-1.5 rounded-lg text-[#718096] hover:text-[#123B35] hover:bg-[#EAF5F1]"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {permissions.canEditPatients && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPatient(p);
                                  setEditModalOpen(true);
                                }}
                                title="Edit Patient"
                                className="p-1.5 rounded-lg text-[#718096] hover:text-[#123B35] hover:bg-[#EAF5F1]"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => archivePatient(p.id)}
                                title="Archive Patient"
                                className="p-1.5 rounded-lg text-[#718096] hover:text-amber-700 hover:bg-amber-50"
                              >
                                <Archive className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={page}
              totalItems={filteredDirectory.length}
              pageSize={7}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* TAB 3: MULTI-SECTION REGISTER NEW PATIENT */}
      {activeTab === 'register' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 max-w-4xl">
          {createdPatient ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#253342]">
                Patient Registered Successfully
              </h3>
              <p className="text-xs text-[#718096]">
                {createdPatient.name} has been assigned ID{' '}
                <strong className="text-[#123B35]">{createdPatient.id}</strong>.
              </p>
              <div className="flex justify-center">
                <QRCodeBadge value={createdPatient.id} size={96} />
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(createdPatient.id)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg"
                >
                  Open Patient Profile
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/appointments')}
                  className="px-4 py-2 text-xs font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg"
                >
                  Check-In / Schedule Visit
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedPatient(null)}
                  className="px-4 py-2 text-xs font-medium text-[#718096] border border-[#E2E8E5] rounded-lg"
                >
                  Register Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegSubmit} className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[#253342]">
                  New Patient Registration Form
                </h3>
                <p className="text-xs text-[#718096]">
                  Complete the sections below. Real-time duplicate detection runs automatically.
                </p>
              </div>

              {/* Duplicate Alert Banner */}
              {potentialDuplicates.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Possible Duplicate Patient(s) Detected
                  </div>
                  <div className="space-y-1.5">
                    {potentialDuplicates.map((dup) => (
                      <div
                        key={dup.id}
                        className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-amber-200 text-xs"
                      >
                        <span>
                          <strong>{dup.name}</strong> ({dup.id}) · {dup.phone}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedProfileId(dup.id)}
                          className="text-[#123B35] font-semibold hover:underline"
                        >
                          Select Existing
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Section A: Personal */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#123B35] border-b border-[#E2E8E5] pb-1.5">
                  Section A: Personal Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">First Name *</label>
                    <input
                      type="text"
                      value={regForm.firstName}
                      onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                    {regErrors.firstName && <p className="text-xs text-red-600 mt-1">{regErrors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Middle Name</label>
                    <input
                      type="text"
                      value={regForm.middleName}
                      onChange={(e) => setRegForm({ ...regForm, middleName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Last Name *</label>
                    <input
                      type="text"
                      value={regForm.lastName}
                      onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                    {regErrors.lastName && <p className="text-xs text-red-600 mt-1">{regErrors.lastName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Gender</label>
                    <select
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={regForm.dob}
                      onChange={(e) => setRegForm({ ...regForm, dob: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Calculated Age</label>
                    <input
                      type="text"
                      readOnly
                      value={regForm.dob ? `${calculateAge(regForm.dob)} yrs` : '—'}
                      className="w-full px-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg text-[#718096]"
                    />
                  </div>
                </div>
              </div>

              {/* Section B: Contact */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#123B35] border-b border-[#E2E8E5] pb-1.5">
                  Section B: Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Phone Number *</label>
                    <input
                      type="text"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="+251 911 000 000"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                    {regErrors.phone && <p className="text-xs text-red-600 mt-1">{regErrors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Sub-City</label>
                    <input
                      type="text"
                      value={regForm.subCity}
                      onChange={(e) => setRegForm({ ...regForm, subCity: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Section C & D: Emergency & Medical */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#123B35] border-b border-[#E2E8E5] pb-1.5">
                  Section C &amp; D: Emergency Contact &amp; Medical Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Emergency Contact Name &amp; Phone</label>
                    <input
                      type="text"
                      value={regForm.emergencyContact}
                      onChange={(e) => setRegForm({ ...regForm, emergencyContact: e.target.value })}
                      placeholder="Name (+251 ...)"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Blood Group (if known)</label>
                    <select
                      value={regForm.bloodGroup}
                      onChange={(e) => setRegForm({ ...regForm, bloodGroup: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
                    >
                      {['Unknown', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#253342] mb-1">Known Allergies</label>
                    <input
                      type="text"
                      value={regForm.allergies}
                      onChange={(e) => setRegForm({ ...regForm, allergies: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-[#253342] mb-1">Existing Medical Conditions</label>
                    <input
                      type="text"
                      value={regForm.existingConditions}
                      onChange={(e) => setRegForm({ ...regForm, existingConditions: e.target.value })}
                      placeholder="e.g. Diabetes, Hypertension, or leave blank"
                      className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8E5] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => addToast('Registration draft saved locally.')}
                  className="px-4 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg hover:bg-[#F7F9FA]"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
                >
                  Complete Registration & Generate ID
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 4: DUPLICATE REVIEW */}
      {activeTab === 'duplicates' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#253342]">Controlled Duplicate Patient Review</h3>
            <p className="text-xs text-[#718096]">
              Records are never auto-merged. Review matching demographics before confirming a merge.
            </p>
          </div>

          {duplicatePairs.length === 0 ? (
            <p className="text-xs text-[#718096] py-6 text-center bg-[#F7F9FA] rounded-xl">
              No duplicate patient candidates detected.
            </p>
          ) : (
            <div className="space-y-3">
              {duplicatePairs.map((pair, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-[#E2E8E5] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                    <div className="p-3 rounded-lg bg-[#EAF5F1]/60 border border-[#16866F]/20">
                      <p className="text-[10px] uppercase font-semibold text-[#123B35]">Primary Record</p>
                      <p className="font-bold text-[#253342] mt-0.5">{pair.primary.name} ({pair.primary.id})</p>
                      <p className="text-[#718096]">{pair.primary.phone} · {pair.primary.subCity}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200">
                      <p className="text-[10px] uppercase font-semibold text-amber-800">Suspected Duplicate</p>
                      <p className="font-bold text-[#253342] mt-0.5">{pair.duplicate.name} ({pair.duplicate.id})</p>
                      <p className="text-[#718096]">{pair.duplicate.phone} · {pair.duplicate.subCity}</p>
                    </div>
                  </div>
                  {permissions.canMergePatients && (
                    <button
                      type="button"
                      onClick={() => mergePatients(pair.primary.id, pair.duplicate.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-[#123B35] rounded-lg shrink-0"
                    >
                      <GitMerge className="w-3.5 h-3.5" />
                      Confirm Merge
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Data Correction Requests Panel inside Duplicate Review */}
      {activeTab === 'duplicates' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-semibold text-[#253342]">Patient Data Correction Requests</h3>
          {correctionRequests.map((req) => (
            <div key={req.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#253342]">
                  {req.patientName} ({req.patientId}) — {req.field}: <span className="text-[#123B35]">{req.requestedValue}</span>
                </p>
                <p className="text-[#718096]">Reason: {req.reason} · {req.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={req.status} />
                {req.status === 'Pending' && permissions.canMergePatients && (
                  <>
                    <button type="button" onClick={() => resolveCorrectionRequest(req.id, 'Approved')} className="px-2.5 py-1 font-semibold text-white bg-[#123B35] rounded-lg">Approve</button>
                    <button type="button" onClick={() => resolveCorrectionRequest(req.id, 'Rejected')} className="px-2.5 py-1 font-semibold text-red-700 bg-red-50 rounded-lg">Reject</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: ARCHIVED PATIENTS */}
      {activeTab === 'archived' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-[#253342] mb-3">Archived Patient Records</h3>
          {archivedPatients.length === 0 ? (
            <p className="text-xs text-[#718096] py-6 text-center bg-[#F7F9FA] rounded-xl">
              No archived patient records.
            </p>
          ) : (
            <div className="space-y-2">
              {archivedPatients.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#253342]">{p.name} ({p.id})</p>
                    <p className="text-[#718096]">{p.phone} · Registered {p.registrationDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updatePatient(p.id, { status: 'Active' })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-[#123B35] bg-[#EAF5F1] rounded-lg"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <PatientFormModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        patient={editingPatient}
      />
    </div>
  );
}
