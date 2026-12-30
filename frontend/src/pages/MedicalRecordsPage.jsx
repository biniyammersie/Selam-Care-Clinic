import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Activity,
  Pill,
  FlaskConical,
  History,
  Stethoscope,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Save,
  CalendarPlus,
  FileEdit,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { calculateBMI } from '../utils/formatters';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const TABS = [
  { id: 'consultation', label: 'Consultation Workspace', icon: Stethoscope },
  { id: 'vitals', label: 'Vital Signs', icon: Activity },
  { id: 'prescriptions', label: 'Prescriptions (Rx)', icon: Pill },
  { id: 'labs', label: 'Lab & Imaging', icon: FlaskConical },
  { id: 'timeline', label: 'Medical Timeline', icon: History },
];

export default function MedicalRecordsPage() {
  const [searchParams] = useSearchParams();
  const {
    patients,
    medicalRecords,
    labTests,
    doctors,
    medicines,
    permissions,
    addDiagnosis,
    amendDiagnosis,
    updateVitals,
    addPrescription,
    addLabTest,
    addAppointment,
    addToast,
  } = useClinic();

  const [selectedId, setSelectedId] = useState(
    searchParams.get('patient') || patients[0]?.id || 'PAT-1001'
  );
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('consultation');

  // Consultation Form
  const [consultForm, setConsultForm] = useState({
    chiefComplaint: '',
    examFindings: '',
    condition: '',
    icd10: '',
    notes: '',
    doctor: doctors[0]?.name || 'Dr. Tewodros Kassahun',
  });
  const [aiSuggested, setAiSuggested] = useState(false);
  const [amendTarget, setAmendTarget] = useState(null);
  const [amendNote, setAmendNote] = useState('');
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('2027-01-10');
  const [followUpTime, setFollowUpTime] = useState('10:00');

  // Vitals Form
  const [vitalsForm, setVitalsForm] = useState({
    bp: '120/80 mmHg',
    heartRate: '74 bpm',
    respiratoryRate: '16 /min',
    temp: '36.7 °C',
    weight: '72',
    height: '172',
    spo2: '98%',
  });

  // Prescription Form
  const [rxForm, setRxForm] = useState({
    medication: medicines[0]?.name || 'Amoxicillin 500mg',
    dosage: '1 capsule 3 times daily',
    route: 'Oral',
    duration: '7 days',
    quantity: 21,
  });

  // Lab Order Form
  const [labForm, setLabForm] = useState({
    testName: 'Complete Blood Count (CBC)',
    category: 'Hematology',
    priority: 'Routine',
  });

  useEffect(() => {
    const paramId = searchParams.get('patient');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const selectedPatient = patients.find((p) => p.id === selectedId) || patients[0];
  const record = medicalRecords.find((r) => r.patientId === selectedPatient?.id);
  const patientLabs = labTests.filter((t) => t.patientId === selectedPatient?.id);

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleAIDraft = () => {
    setConsultForm((prev) => ({
      ...prev,
      chiefComplaint: prev.chiefComplaint || 'Follow-up evaluation and symptom review',
      examFindings:
        prev.examFindings ||
        'Alert and oriented. Chest clear to auscultation bilaterally. Regular heart rate and rhythm.',
      notes:
        'AI DRAFT (Requires Clinician Review): Patient stable. Continue current management plan, reinforce lifestyle guidance, and schedule follow-up in 4 weeks.',
    }));
    setAiSuggested(true);
    addToast('AI clinical draft generated — review and edit before finalizing.');
  };

  const handleSaveConsultation = (status) => {
    if (!consultForm.condition.trim()) {
      addToast('Primary diagnosis is required.', 'error');
      return;
    }
    addDiagnosis(selectedPatient.id, {
      ...consultForm,
      status,
      date: new Date().toISOString().split('T')[0],
    });
    setConsultForm({
      chiefComplaint: '',
      examFindings: '',
      condition: '',
      icd10: '',
      notes: '',
      doctor: doctors[0]?.name || 'Dr. Tewodros Kassahun',
    });
    setAiSuggested(false);
  };

  const handleVitalsSave = (e) => {
    e.preventDefault();
    updateVitals(selectedPatient.id, {
      ...vitalsForm,
      weight: `${vitalsForm.weight} kg`,
      height: `${vitalsForm.height} cm`,
      recordedBy: 'Authorized Clinician',
      recordedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
  };

  const handleRxSubmit = (e) => {
    e.preventDefault();
    addPrescription(selectedPatient.id, {
      ...rxForm,
      quantity: Number(rxForm.quantity),
      prescriber: consultForm.doctor,
    });
  };

  const handleLabSubmit = (e) => {
    e.preventDefault();
    addLabTest({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      requestedBy: consultForm.doctor,
      ...labForm,
    });
  };

  const bmi = calculateBMI(vitalsForm.weight, vitalsForm.height);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Patient List */}
      <div className="lg:col-span-4 xl:col-span-3 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden flex flex-col max-h-[calc(100vh-140px)]">
        <div className="p-3 border-b border-[#E2E8E5]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find assigned patient..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#123B35]"
            />
          </div>
        </div>
        <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
          {filteredPatients.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-4 py-3 transition-colors flex items-center justify-between ${
                p.id === selectedPatient?.id
                  ? 'bg-[#EAF5F1] border-l-4 border-l-[#123B35]'
                  : 'hover:bg-[#F7F9FA]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#253342] truncate">{p.name}</p>
                <p className="text-[11px] text-[#718096]">{p.id} · {p.gender}, {p.age}y</p>
              </div>
              <span className="text-[11px] font-semibold text-[#123B35] bg-white px-2 py-0.5 rounded border border-[#E2E8E5]">
                {p.bloodGroup}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Right Clinical EMR Workspace */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-5">
        {selectedPatient && (
          <>
            {/* Patient Header */}
            <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-[#253342]">{selectedPatient.name}</h2>
                  <Badge status={selectedPatient.status} />
                </div>
                <p className="text-xs text-[#718096] mt-1">
                  {selectedPatient.id} · {selectedPatient.gender}, {selectedPatient.age} yrs · Blood: <strong className="text-[#253342]">{selectedPatient.bloodGroup}</strong> · Conditions: {selectedPatient.existingConditions || 'None'}
                </p>
                {selectedPatient.allergies && selectedPatient.allergies !== 'None' && (
                  <p className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Allergy Alert: {selectedPatient.allergies}
                  </p>
                )}
              </div>
            </div>

            {/* EMR Tabs */}
            <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
              <div className="border-b border-[#E2E8E5] px-4 flex items-center gap-1 overflow-x-auto">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                        activeTab === tab.id
                          ? 'border-[#123B35] text-[#123B35] font-semibold'
                          : 'border-transparent text-[#718096] hover:text-[#253342]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-5">
                {/* CONSULTATION WORKSPACE */}
                {activeTab === 'consultation' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#123B35]">
                        New Clinical Consultation Note
                      </h4>
                      <button
                        type="button"
                        onClick={handleAIDraft}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d7ebe4]"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        AI-Assisted Draft
                      </button>
                    </div>

                    {aiSuggested && (
                      <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                        <strong>AI Draft Suggestion:</strong> Content below is a clinical draft and must be reviewed, verified, and finalized by an authorized clinician.
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#253342] mb-1">Chief Complaint & History of Present Illness</label>
                        <input
                          type="text"
                          value={consultForm.chiefComplaint}
                          onChange={(e) => setConsultForm({ ...consultForm, chiefComplaint: e.target.value })}
                          placeholder="Main patient complaint and duration..."
                          className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#253342] mb-1">Physical Examination Findings</label>
                        <textarea
                          rows={2}
                          value={consultForm.examFindings}
                          onChange={(e) => setConsultForm({ ...consultForm, examFindings: e.target.value })}
                          placeholder="Objective clinical exam findings..."
                          className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-[#253342] mb-1">Primary Diagnosis *</label>
                        <input
                          type="text"
                          value={consultForm.condition}
                          onChange={(e) => setConsultForm({ ...consultForm, condition: e.target.value })}
                          placeholder="e.g. Controlled Essential Hypertension"
                          className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-[#253342] mb-1">ICD-10 Code</label>
                        <input
                          type="text"
                          value={consultForm.icd10}
                          onChange={(e) => setConsultForm({ ...consultForm, icd10: e.target.value })}
                          placeholder="e.g. I10"
                          className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#253342] mb-1">Treatment Plan & Clinical Summary</label>
                        <textarea
                          rows={3}
                          value={consultForm.notes}
                          onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })}
                          placeholder="Recommendations, instructions, follow-up..."
                          className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[#E2E8E5]">
                      <button
                        type="button"
                        onClick={() => setFollowUpOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#123B35] bg-[#EAF5F1] rounded-lg hover:bg-[#d8ece5]"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Schedule Follow-Up
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveConsultation('Draft')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#253342] bg-white border border-[#E2E8E5] rounded-lg"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={!permissions.canWriteConsultation && permissions.canEditPatients === false}
                          onClick={() => handleSaveConsultation('Finalized')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Finalize &amp; Bill
                        </button>
                      </div>
                    </div>

                    {/* Existing Diagnoses */}
                    <div className="pt-4 border-t border-[#E2E8E5] space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                        Previous Consultation Records
                      </h4>
                      {(record?.diagnoses || []).map((dx) => (
                        <div key={dx.id} className="p-4 rounded-xl border border-[#E2E8E5] bg-[#F7F9FA]/60 text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#253342]">
                              {dx.condition} {dx.icd10 && `(${dx.icd10})`}
                            </span>
                            <div className="flex items-center gap-2">
                              <Badge status={dx.status || 'Finalized'} />
                              <span className="text-[#718096] tabular-nums">{dx.date}</span>
                              {permissions.canWriteConsultation && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAmendTarget(dx);
                                    setAmendNote('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#E2E8E5] text-[11px] font-medium text-[#123B35] hover:bg-[#EAF5F1]"
                                >
                                  <FileEdit className="w-3 h-3" />
                                  Amend
                                </button>
                              )}
                            </div>
                          </div>
                          {dx.chiefComplaint && <p className="text-[#718096]">CC: {dx.chiefComplaint}</p>}
                          <p className="text-[#253342]">{dx.notes}</p>
                          {(dx.amendments || []).map((am) => (
                            <div key={am.id} className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                              <strong>Audited Amendment ({am.date} · {am.by}):</strong> {am.note}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* VITAL SIGNS */}
                {activeTab === 'vitals' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {Object.entries(record?.vitals || {}).slice(0, 6).map(([k, v]) => (
                        <div key={k} className="p-3 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5]">
                          <p className="text-[11px] uppercase text-[#718096]">{k}</p>
                          <p className="text-sm font-bold text-[#253342] mt-1 tabular-nums">{v}</p>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleVitalsSave} className="p-4 rounded-xl border border-[#E2E8E5] space-y-4 text-xs">
                      <h4 className="font-semibold text-[#253342]">Record New Vital Signs</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[#718096] mb-1">Blood Pressure</label>
                          <input type="text" value={vitalsForm.bp} onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Pulse Rate</label>
                          <input type="text" value={vitalsForm.heartRate} onChange={(e) => setVitalsForm({ ...vitalsForm, heartRate: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Temperature</label>
                          <input type="text" value={vitalsForm.temp} onChange={(e) => setVitalsForm({ ...vitalsForm, temp: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">SpO2</label>
                          <input type="text" value={vitalsForm.spo2} onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Weight (kg)</label>
                          <input type="number" value={vitalsForm.weight} onChange={(e) => setVitalsForm({ ...vitalsForm, weight: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Height (cm)</label>
                          <input type="number" value={vitalsForm.height} onChange={(e) => setVitalsForm({ ...vitalsForm, height: e.target.value })} className="w-full px-3 py-1.5 border border-[#E2E8E5] rounded-lg" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Calculated BMI</label>
                          <input type="text" readOnly value={`${bmi} kg/m²`} className="w-full px-3 py-1.5 bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg font-semibold" />
                        </div>
                      </div>
                      <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">
                        Save Vital Signs
                      </button>
                    </form>
                  </div>
                )}

                {/* PRESCRIPTIONS */}
                {activeTab === 'prescriptions' && (
                  <div className="space-y-5">
                    <form onSubmit={handleRxSubmit} className="p-4 rounded-xl border border-[#E2E8E5] bg-[#F7F9FA]/50 space-y-3 text-xs">
                      <h4 className="font-semibold text-[#253342]">Create Electronic Prescription (Sent to Pharmacy)</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[#718096] mb-1">Medication</label>
                          <select value={rxForm.medication} onChange={(e) => setRxForm({ ...rxForm, medication: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
                            {medicines.map((m) => (
                              <option key={m.id} value={m.name}>{m.name} (Stock: {m.stock})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Dosage & Frequency</label>
                          <input type="text" value={rxForm.dosage} onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white" />
                        </div>
                        <div>
                          <label className="block text-[#718096] mb-1">Quantity</label>
                          <input type="number" value={rxForm.quantity} onChange={(e) => setRxForm({ ...rxForm, quantity: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white" />
                        </div>
                      </div>
                      <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">
                        Send Prescription to Pharmacy
                      </button>
                    </form>

                    <div className="space-y-2">
                      {(record?.prescriptions || []).map((rx) => (
                        <div key={rx.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-[#253342]">{rx.medication} ({rx.id})</p>
                            <p className="text-[#718096]">{rx.dosage} · {rx.duration} · Qty: {rx.quantity || 30}</p>
                          </div>
                          <Badge status={rx.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* LAB & IMAGING */}
                {activeTab === 'labs' && (
                  <div className="space-y-5">
                    <form onSubmit={handleLabSubmit} className="p-4 rounded-xl border border-[#E2E8E5] bg-[#F7F9FA]/50 flex flex-wrap items-end gap-3 text-xs">
                      <div className="flex-1 min-w-[200px]">
                        <label className="block text-[#718096] mb-1">Order Laboratory / Imaging Test</label>
                        <input type="text" required value={labForm.testName} onChange={(e) => setLabForm({ ...labForm, testName: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white" />
                      </div>
                      <div>
                        <label className="block text-[#718096] mb-1">Priority</label>
                        <select value={labForm.priority} onChange={(e) => setLabForm({ ...labForm, priority: e.target.value })} className="px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
                          <option value="Routine">Routine</option>
                          <option value="Urgent">Urgent</option>
                        </select>
                      </div>
                      <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">
                        Submit Lab Order
                      </button>
                    </form>

                    <div className="space-y-2">
                      {patientLabs.map((l) => (
                        <div key={l.id} className="p-3.5 rounded-xl border border-[#E2E8E5] flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-[#253342]">{l.testName} ({l.id})</p>
                            <p className="text-[#718096]">{l.result}</p>
                          </div>
                          <Badge status={l.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TIMELINE */}
                {activeTab === 'timeline' && (
                  <div className="space-y-2.5 text-xs">
                    {(record?.visits || []).map((v, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-[#E2E8E5] flex justify-between">
                        <div>
                          <p className="font-semibold text-[#253342]">{v.reason}</p>
                          <p className="text-[#718096]">{v.department} · {v.doctor}</p>
                        </div>
                        <span className="text-[#718096] tabular-nums">{v.date}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Audited Amendment Modal */}
      <Modal
        isOpen={Boolean(amendTarget)}
        onClose={() => setAmendTarget(null)}
        title="Amend Finalized Clinical Record"
        subtitle="Original record is preserved; amendment is permanently audited"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!amendNote.trim() || !amendTarget) return;
            amendDiagnosis(selectedPatient.id, amendTarget.id, amendNote, consultForm.doctor);
            setAmendTarget(null);
          }}
          className="space-y-4 text-xs"
        >
          <textarea
            rows={3}
            required
            value={amendNote}
            onChange={(e) => setAmendNote(e.target.value)}
            placeholder="Enter correction or clinical addendum reason..."
            className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAmendTarget(null)} className="px-4 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Save Amendment</button>
          </div>
        </form>
      </Modal>

      {/* Schedule Follow-Up Modal */}
      <Modal
        isOpen={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        title="Schedule Follow-Up Visit"
        subtitle={`Patient: ${selectedPatient?.name || ''}`}
        maxWidth="max-w-sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const doc = doctors.find((d) => d.name === consultForm.doctor) || doctors[0];
            addAppointment({
              patientId: selectedPatient.id,
              patientName: selectedPatient.name,
              doctorId: doc.id,
              doctorName: doc.name,
              department: doc.department,
              date: followUpDate,
              time: followUpTime,
              duration: 20,
              type: 'Follow-up',
              status: 'Scheduled',
              notes: 'Doctor-ordered follow-up consultation',
            });
            setFollowUpOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="block font-medium text-[#253342] mb-1">Follow-Up Date</label>
            <input type="date" required value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          </div>
          <div>
            <label className="block font-medium text-[#253342] mb-1">Time</label>
            <input type="time" required value={followUpTime} onChange={(e) => setFollowUpTime(e.target.value)} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFollowUpOpen(false)} className="px-4 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Confirm Follow-Up</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
