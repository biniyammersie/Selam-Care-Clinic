import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Printer,
  CreditCard,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatETB } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const TABS = [
  { id: 'invoices', label: 'Invoices & Payments' },
  { id: 'outstanding', label: 'Outstanding Balances' },
  { id: 'shifts', label: 'Cashier Shifts' },
  { id: 'refunds', label: 'Refunds' },
  { id: 'insurance', label: 'Insurance Claims' },
  { id: 'pricing', label: 'Service Pricing' },
  { id: 'expenses', label: 'Expenses' },
];

export default function BillingPage() {
  const {
    invoices,
    patients,
    servicePrices,
    expenses,
    refunds,
    insuranceClaims,
    cashierShifts,
    permissions,
    addInvoice,
    recordPayment,
    addExpense,
    updateRefundStatus,
    openCashierShift,
    closeCashierShift,
    approveCashierShift,
    clinicSettings,
  } = useClinic();

  const [activeTab, setActiveTab] = useState('invoices');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);

  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Telebirr');
  const [payRef, setPayRef] = useState('');

  // Multi-item invoice builder
  const [invPatientId, setInvPatientId] = useState(patients[0]?.id || '');
  const [invItems, setInvItems] = useState([
    { description: 'General Consultation', qty: 1, price: 850 },
  ]);
  const [invDiscount, setInvDiscount] = useState(0);
  const [openingCash, setOpeningCash] = useState('2000');
  const [closingCash, setClosingCash] = useState('');

  // Expense form
  const [expForm, setExpForm] = useState({
    category: 'Medical Supplies',
    description: '',
    amount: '',
    method: 'Bank Transfer',
  });

  const totals = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + i.total, 0);
    const collected = invoices.reduce((s, i) => s + i.paid, 0);
    const outstanding = billed - collected;
    return { billed, collected, outstanding };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesSearch =
        !q ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter]);

  const invSubtotal = invItems.reduce((s, i) => s + i.qty * i.price, 0);
  const invGrandTotal = Math.max(0, invSubtotal - Number(invDiscount || 0));

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === invPatientId);
    addInvoice({
      patientId: invPatientId,
      patientName: patient?.name || 'Unknown',
      dueDate: '2026-12-30',
      items: invItems,
      discount: Number(invDiscount || 0),
      total: invGrandTotal,
      paid: 0,
      status: 'Pending',
      method: '—',
      reference: '—',
    });
    setCreateOpen(false);
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!payInvoice || !Number(payAmount)) return;
    recordPayment(payInvoice.id, Number(payAmount), payMethod, payRef);
    setPayInvoice(null);
    setPayRef('');
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl px-4 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-3.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'border-[#123B35] text-[#123B35] font-semibold'
                  : 'border-transparent text-[#718096] hover:text-[#253342]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29] shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Invoice
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Billed (Dec)"
          value={formatETB(totals.billed)}
          subtitle={`${invoices.length} invoices`}
          icon={CreditCard}
        />
        <StatCard
          title="Collected Revenue"
          value={formatETB(totals.collected)}
          delta={`${Math.round((totals.collected / (totals.billed || 1)) * 100)}% collection`}
          deltaType="positive"
          icon={Wallet}
        />
        <StatCard
          title="Outstanding Balances"
          value={formatETB(totals.outstanding)}
          delta={`${invoices.filter((i) => i.status !== 'Paid').length} open invoices`}
          deltaType={totals.outstanding > 0 ? 'negative' : 'positive'}
          icon={AlertCircle}
        />
      </div>

      {/* TAB 1 & 2: INVOICES / OUTSTANDING */}
      {(activeTab === 'invoices' || activeTab === 'outstanding') && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search invoice ID or patient..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg"
              />
            </div>
            {activeTab === 'invoices' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E8E5] rounded-lg"
              >
                <option value="All">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            )}
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Total (ETB)</th>
                    <th className="py-3 px-4">Paid</th>
                    <th className="py-3 px-4">Balance</th>
                    <th className="py-3 px-4">Method / Ref</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered
                    .filter((inv) => activeTab !== 'outstanding' || inv.total - inv.paid > 0)
                    .map((inv) => {
                      const balance = inv.total - inv.paid;
                      return (
                        <tr key={inv.id} className="hover:bg-[#F7F9FA]">
                          <td className="py-3.5 px-4 font-semibold text-[#123B35] tabular-nums">{inv.id}</td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#253342]">{inv.patientName}</p>
                            <p className="text-[11px] text-[#718096]">{inv.patientId}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[#718096] tabular-nums">{inv.date}</td>
                          <td className="py-3.5 px-4 font-semibold text-[#253342] tabular-nums">{formatETB(inv.total)}</td>
                          <td className="py-3.5 px-4 text-emerald-700 tabular-nums">{formatETB(inv.paid)}</td>
                          <td className="py-3.5 px-4 font-medium text-[#253342] tabular-nums">{formatETB(balance)}</td>
                          <td className="py-3.5 px-4 text-[#718096]">
                            <p>{inv.method}</p>
                            <p className="text-[10px] font-mono">{inv.reference || '—'}</p>
                          </td>
                          <td className="py-3.5 px-4"><Badge status={inv.status} /></td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {balance > 0 && permissions.canCollectPayment && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPayInvoice(inv);
                                    setPayAmount(String(balance));
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#123B35] rounded-lg"
                                >
                                  Pay
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setPrintInvoice(inv)}
                                title="Print Privacy-Safe Receipt"
                                className="p-1.5 rounded-lg text-[#718096] hover:text-[#123B35] hover:bg-[#EAF5F1]"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2B: CASHIER SHIFTS */}
      {activeTab === 'shifts' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-wrap items-end justify-between gap-4 text-xs">
            <div className="flex items-end gap-3">
              <div>
                <label className="block font-medium text-[#253342] mb-1">Opening Cash Float (ETB)</label>
                <input
                  type="number"
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  className="w-40 px-3 py-2 border border-[#E2E8E5] rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={() => openCashierShift(openingCash)}
                className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg"
              >
                Open New Shift
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-3 px-4">Shift</th>
                  <th className="py-3 px-4">Cashier</th>
                  <th className="py-3 px-4">Opening</th>
                  <th className="py-3 px-4">Expected Closing</th>
                  <th className="py-3 px-4">Actual / Variance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cashierShifts.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#123B35]">{s.id}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#253342]">{s.cashier}</p>
                      <p className="text-[11px] text-[#718096]">{s.openedAt}</p>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{formatETB(s.openingBalance)}</td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{formatETB(s.expectedClosing)}</td>
                    <td className="py-3.5 px-4 tabular-nums">
                      {s.actualClosing !== null ? `${formatETB(s.actualClosing)} (${formatETB(s.variance)})` : '—'}
                    </td>
                    <td className="py-3.5 px-4"><Badge status={s.status === 'Open' ? 'Active' : s.status === 'Approved' ? 'Approved' : 'Pending'} /></td>
                    <td className="py-3.5 px-4 text-right">
                      {s.status === 'Open' && (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            placeholder="Actual ETB"
                            value={closingCash}
                            onChange={(e) => setClosingCash(e.target.value)}
                            className="w-24 px-2 py-1 border border-[#E2E8E5] rounded"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!closingCash) return;
                              closeCashierShift(s.id, closingCash);
                              setClosingCash('');
                            }}
                            className="px-2.5 py-1 font-semibold text-white bg-[#123B35] rounded"
                          >
                            Close
                          </button>
                        </div>
                      )}
                      {s.status === 'Pending Approval' && permissions.canApproveRefund && (
                        <button
                          type="button"
                          onClick={() => approveCashierShift(s.id)}
                          className="px-2.5 py-1 font-semibold text-[#123B35] bg-[#EAF5F1] rounded"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REFUNDS */}
      {activeTab === 'refunds' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#253342]">Controlled Refund Requests</h3>
          {refunds.map((r) => (
            <div key={r.id} className="p-4 rounded-xl border border-[#E2E8E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#253342]">{r.patientName} · {r.invoiceId} ({formatETB(r.amount)})</p>
                <p className="text-[#718096] mt-0.5">Reason: {r.reason} · Requested by {r.requestedBy}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={r.status} />
                {r.status === 'Pending' && permissions.canApproveRefund && (
                  <>
                    <button type="button" onClick={() => updateRefundStatus(r.id, 'Approved')} className="px-3 py-1.5 font-semibold text-white bg-[#123B35] rounded-lg">Approve</button>
                    <button type="button" onClick={() => updateRefundStatus(r.id, 'Rejected')} className="px-3 py-1.5 font-semibold text-red-700 bg-red-50 rounded-lg">Reject</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: INSURANCE CLAIMS */}
      {activeTab === 'insurance' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                <th className="py-3 px-4">Claim ID</th>
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Patient & Policy</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {insuranceClaims.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 px-4 font-semibold text-[#123B35]">{c.id}</td>
                  <td className="py-3.5 px-4 font-medium text-[#253342]">{c.provider}</td>
                  <td className="py-3.5 px-4">{c.patientName} ({c.policyNo})</td>
                  <td className="py-3.5 px-4 font-semibold tabular-nums">{formatETB(c.amount)}</td>
                  <td className="py-3.5 px-4"><Badge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: SERVICE PRICING */}
      {activeTab === 'pricing' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                <th className="py-3 px-4">Service ID</th>
                <th className="py-3 px-4">Service Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Standard Fee (ETB)</th>
                <th className="py-3 px-4">Effective Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {servicePrices.map((s) => (
                <tr key={s.id}>
                  <td className="py-3.5 px-4 font-semibold text-[#123B35]">{s.id}</td>
                  <td className="py-3.5 px-4 font-medium text-[#253342]">{s.name}</td>
                  <td className="py-3.5 px-4 text-[#718096]">{s.category}</td>
                  <td className="py-3.5 px-4 font-semibold tabular-nums">{formatETB(s.price)}</td>
                  <td className="py-3.5 px-4 text-[#718096] tabular-nums">{s.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!expForm.description || !expForm.amount) return;
              addExpense({
                ...expForm,
                amount: Number(expForm.amount),
                date: new Date().toISOString().split('T')[0],
              });
              setExpForm({ ...expForm, description: '', amount: '' });
            }}
            className="bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-3 text-xs"
          >
            <h4 className="font-semibold text-[#253342]">Record Clinic Expense</h4>
            <input type="text" required placeholder="Expense description" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
            <input type="number" required placeholder="Amount (ETB)" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
            <button type="submit" className="w-full py-2 font-semibold text-white bg-[#123B35] rounded-lg">Save Expense</button>
          </form>

          <div className="lg:col-span-2 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#123B35]">{ex.id}</td>
                    <td className="py-3.5 px-4">{ex.description} <span className="text-[#718096]">({ex.date})</span></td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{formatETB(ex.amount)}</td>
                    <td className="py-3.5 px-4"><Badge status={ex.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Multi-Item Invoice Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Patient Invoice"
        subtitle="Add clinic services with automatic ETB calculation"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#253342] mb-1">Patient</label>
            <select value={invPatientId} onChange={(e) => setInvPatientId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white">
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#253342]">Service Line Items</span>
              <button
                type="button"
                onClick={() => setInvItems([...invItems, { description: 'Complete Blood Count (CBC)', qty: 1, price: 650 }])}
                className="text-[#123B35] font-semibold hover:underline"
              >
                + Add Item
              </button>
            </div>
            {invItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...invItems];
                    next[idx].description = e.target.value;
                    setInvItems(next);
                  }}
                  className="col-span-6 px-2.5 py-1.5 border border-[#E2E8E5] rounded-lg"
                />
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => {
                    const next = [...invItems];
                    next[idx].qty = Number(e.target.value) || 1;
                    setInvItems(next);
                  }}
                  className="col-span-2 px-2 py-1.5 border border-[#E2E8E5] rounded-lg"
                />
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => {
                    const next = [...invItems];
                    next[idx].price = Number(e.target.value) || 0;
                    setInvItems(next);
                  }}
                  className="col-span-3 px-2 py-1.5 border border-[#E2E8E5] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => invItems.length > 1 && setInvItems(invItems.filter((_, i) => i !== idx))}
                  className="col-span-1 text-red-500 flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] flex items-center justify-between">
            <div>
              <label className="text-[#718096] mr-2">Discount (ETB):</label>
              <input type="number" min="0" value={invDiscount} onChange={(e) => setInvDiscount(e.target.value)} className="w-24 px-2 py-1 bg-white border border-[#E2E8E5] rounded" />
            </div>
            <div className="text-right">
              <p className="text-[#718096]">Grand Total</p>
              <p className="text-base font-bold text-[#123B35] tabular-nums">{formatETB(invGrandTotal)}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 font-medium text-[#718096] border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Generate Invoice</button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        isOpen={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={`Collect Payment — ${payInvoice?.id || ''}`}
        subtitle={payInvoice?.patientName}
        maxWidth="max-w-sm"
      >
        {payInvoice && (
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#F7F9FA] border border-[#E2E8E5] text-xs flex justify-between">
              <span className="text-[#718096]">Remaining Balance:</span>
              <span className="font-bold text-[#253342] tabular-nums">
                {formatETB(payInvoice.total - payInvoice.paid)}
              </span>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Amount (ETB)</label>
              <input type="number" required min="1" max={payInvoice.total - payInvoice.paid} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Payment Method</label>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white">
                <option value="Telebirr">Telebirr</option>
                <option value="CBE Birr">CBE Birr</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="POS Card">POS Card</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#253342] mb-1">Transaction Reference</label>
              <input type="text" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Optional provider ref..." className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            </div>
            <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
              <button type="button" onClick={() => setPayInvoice(null)} className="px-4 py-2 text-xs font-medium text-[#718096] border border-[#E2E8E5] rounded-lg">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Privacy-Safe Printable Receipt */}
      <Modal
        isOpen={Boolean(printInvoice)}
        onClose={() => setPrintInvoice(null)}
        title="Printable Official Receipt"
        subtitle="Clinical diagnoses are omitted for patient privacy"
        maxWidth="max-w-xl"
      >
        {printInvoice && (
          <div className="space-y-5">
            <div className="printable-area p-5 border border-[#E2E8E5] rounded-xl bg-white space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-[#123B35]">{clinicSettings.clinicName}</h3>
                  <p className="text-xs text-[#718096]">{clinicSettings.address}</p>
                  <p className="text-xs text-[#718096]">{clinicSettings.phone}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-[#253342] text-sm">{printInvoice.id}</p>
                  <p className="text-[#718096]">Date: {printInvoice.date}</p>
                  <Badge status={printInvoice.status} className="mt-1" />
                </div>
              </div>

              <div className="text-xs">
                <p className="text-[#718096]">Billed To:</p>
                <p className="font-semibold text-[#253342] text-sm">{printInvoice.patientName}</p>
                <p className="text-[#718096]">Patient ID: {printInvoice.patientId}</p>
              </div>

              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[#718096] uppercase text-[11px]">
                    <th className="py-2">Service Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Amount (ETB)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {printInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 text-[#253342]">{item.description}</td>
                      <td className="py-2.5 text-center tabular-nums">{item.qty}</td>
                      <td className="py-2.5 text-right font-medium tabular-nums">{formatETB(item.price * item.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-slate-200 pt-3 space-y-1 text-xs text-right">
                <p className="text-[#718096]">Total: <span className="font-bold text-[#253342] tabular-nums">{formatETB(printInvoice.total)}</span></p>
                <p className="text-emerald-700">Paid ({printInvoice.method}): <span className="font-semibold tabular-nums">{formatETB(printInvoice.paid)}</span></p>
                <p className="text-[#253342] font-bold text-sm">Balance Due: <span className="tabular-nums">{formatETB(printInvoice.total - printInvoice.paid)}</span></p>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2">
              <button type="button" onClick={() => setPrintInvoice(null)} className="px-4 py-2 text-xs font-medium text-[#718096] border border-[#E2E8E5] rounded-lg">Close</button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg">
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
