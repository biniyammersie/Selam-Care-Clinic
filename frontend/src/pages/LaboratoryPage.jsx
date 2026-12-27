import { useState, useMemo } from 'react';
import { Search, Plus, FlaskConical, Edit3 } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function LaboratoryPage() {
  const { labTests, patients, doctors, addLabTest, updateLabTest } = useClinic();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [requestOpen, setRequestOpen] = useState(false);
  const [editingTest, setEditingTest] = useState(null);

  const [reqForm, setReqForm] = useState({
    patientId: patients[0]?.id || '',
    testName: 'Complete Blood Count (CBC)',
    category: 'Hematology',
    requestedBy: doctors[0]?.name || '',
    priority: 'Routine',
  });

  const [resultForm, setResultForm] = useState({
    status: 'Completed',
    result: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labTests.filter((t) => {
      const matchesSearch =
        !q ||
        t.patientName.toLowerCase().includes(q) ||
        t.testName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [labTests, search, statusFilter]);

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === reqForm.patientId);
    addLabTest({
      ...reqForm,
      patientName: patient?.name || 'Unknown',
    });
    setRequestOpen(false);
  };

  const handleResultSubmit = (e) => {
    e.preventDefault();
    if (!editingTest) return;
    updateLabTest(editingTest.id, resultForm);
    setEditingTest(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lab ID, patient, test..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9F8] border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setRequestOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3B2D]"
        >
          <Plus className="w-4 h-4" />
          Request Lab Test
        </button>
      </div>

      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Lab ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Test Name & Category</th>
                <th className="py-3 px-4">Requested By</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Result Summary</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F7F9F8]/70">
                  <td className="py-3.5 px-4 font-semibold text-[#0F4C3A] tabular-nums">
                    {t.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{t.patientName}</p>
                    <p className="text-[11px] text-slate-500">{t.patientId}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900">{t.testName}</p>
                    <p className="text-[11px] text-slate-500">{t.category}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <p>{t.requestedBy}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {t.requestDate}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge status={t.priority} />
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                    {t.result}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge status={t.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTest(t);
                        setResultForm({
                          status: t.status,
                          result: t.result,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#0F4C3A] bg-[#E6F4EF] rounded hover:bg-[#d5ece4]"
                    >
                      <Edit3 className="w-3 h-3" />
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Lab Test Modal */}
      <Modal
        isOpen={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="New Laboratory Test Request"
        subtitle="Order diagnostic testing for a registered patient"
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Patient
            </label>
            <select
              value={reqForm.patientId}
              onChange={(e) =>
                setReqForm({ ...reqForm, patientId: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Test Name
              </label>
              <input
                type="text"
                required
                value={reqForm.testName}
                onChange={(e) =>
                  setReqForm({ ...reqForm, testName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={reqForm.category}
                onChange={(e) =>
                  setReqForm({ ...reqForm, category: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                <option value="Hematology">Hematology</option>
                <option value="Biochemistry">Biochemistry</option>
                <option value="Endocrinology">Endocrinology</option>
                <option value="Microbiology">Microbiology</option>
                <option value="Immunology">Immunology</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ordering Physician
              </label>
              <select
                value={reqForm.requestedBy}
                onChange={(e) =>
                  setReqForm({ ...reqForm, requestedBy: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Priority
              </label>
              <select
                value={reqForm.priority}
                onChange={(e) =>
                  setReqForm({ ...reqForm, priority: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRequestOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Submit Request
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Lab Result Modal */}
      <Modal
        isOpen={Boolean(editingTest)}
        onClose={() => setEditingTest(null)}
        title={`Update Result — ${editingTest?.id || ''}`}
        subtitle={`${editingTest?.testName || ''} · ${editingTest?.patientName || ''}`}
      >
        <form onSubmit={handleResultSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Test Status
            </label>
            <select
              value={resultForm.status}
              onChange={(e) =>
                setResultForm({ ...resultForm, status: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Findings / Result Values
            </label>
            <textarea
              rows={3}
              required
              value={resultForm.result}
              onChange={(e) =>
                setResultForm({ ...resultForm, result: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingTest(null)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
            >
              Save Result
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
