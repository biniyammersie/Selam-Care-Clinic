import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  AlertTriangle,
  PackagePlus,
  CheckCircle2,
  Pill,
  Truck,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatETB } from '../utils/formatters';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

const TABS = [
  { id: 'stock', label: 'Medicine Catalog' },
  { id: 'prescriptions', label: 'Prescription Queue & Dispensing' },
  { id: 'batches', label: 'Batches & FEFO Expiration' },
  { id: 'purchases', label: 'Purchase Orders & Suppliers' },
];

export default function PharmacyPage() {
  const {
    medicines,
    batches,
    suppliers,
    purchaseOrders,
    medicalRecords,
    patients,
    addMedicine,
    restockMedicine,
    dispensePrescription,
    addPurchaseOrder,
    receivePurchaseOrder,
  } = useClinic();

  const [tab, setTab] = useState('stock');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [poOpen, setPoOpen] = useState(false);

  const [medForm, setMedForm] = useState({
    name: '',
    genericName: '',
    category: 'Antibiotic',
    form: 'Tablets',
    stock: '100',
    minStock: '50',
    unitPrice: '15',
    expiryDate: '2027-12-01',
    supplier: 'Ethiopian Pharmaceuticals',
  });

  const [poForm, setPoForm] = useState({
    supplier: suppliers[0]?.name || 'Ethiopian Pharmaceuticals',
    item: medicines[0]?.name || 'Amoxicillin 500mg',
    qty: '100',
    unitCost: '8.5',
    expectedDate: '2026-12-30',
  });

  const lowStockMeds = medicines.filter((m) => m.stock <= m.minStock);
  const expiredBatches = batches.filter((b) => b.status === 'Expired');
  const totalStockValue = medicines.reduce((s, m) => s + m.stock * m.unitPrice, 0);

  const allPrescriptions = useMemo(() => {
    const list = [];
    medicalRecords.forEach((rec) => {
      const pat = patients.find((p) => p.id === rec.patientId);
      rec.prescriptions.forEach((rx) => {
        list.push({
          ...rx,
          patientName: pat?.name || rec.patientId,
          patientId: rec.patientId,
        });
      });
    });
    return list;
  }, [medicalRecords, patients]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [medicines, search]);

  const handleAddMed = (e) => {
    e.preventDefault();
    addMedicine({
      ...medForm,
      stock: Number(medForm.stock),
      minStock: Number(medForm.minStock),
      unitPrice: Number(medForm.unitPrice),
    });
    setAddOpen(false);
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
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-3.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === t.id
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
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#123B35] rounded-lg shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Medicine
        </button>
      </div>

      {/* Alerts */}
      {(lowStockMeds.length > 0 || expiredBatches.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            {lowStockMeds.length > 0 && (
              <p>
                <strong>Low Stock:</strong>{' '}
                {lowStockMeds.map((m) => `${m.name} (${m.stock} left)`).join(', ')}.
              </p>
            )}
            {expiredBatches.length > 0 && (
              <p className="text-red-700 mt-0.5">
                <strong>Expired Batch Blocked from Dispensing:</strong>{' '}
                {expiredBatches.map((b) => `${b.medicineName} (${b.batchNumber})`).join(', ')}.
              </p>
            )}
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Medicine Products" value={medicines.length} subtitle="Active catalog" icon={Pill} />
        <StatCard title="Total Stock Value" value={formatETB(totalStockValue)} subtitle="Retail valuation" icon={Truck} />
        <StatCard title="Low-Stock Items" value={lowStockMeds.length} delta="Below reorder level" deltaType={lowStockMeds.length > 0 ? 'negative' : 'positive'} icon={AlertTriangle} />
        <StatCard title="Pending Rx" value={allPrescriptions.filter((r) => r.status === 'Pending').length} subtitle="Awaiting dispensing" icon={CheckCircle2} />
      </div>

      {/* TAB 1: MEDICINE CATALOG */}
      {tab === 'stock' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine or category..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase text-[#718096]">
                    <th className="py-3 px-4">Medicine</th>
                    <th className="py-3 px-4">Category & Form</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMeds.map((m) => {
                    const isLow = m.stock <= m.minStock;
                    return (
                      <tr key={m.id} className="hover:bg-[#F7F9FA]">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#253342]">{m.name}</p>
                          <p className="text-[11px] text-[#718096]">{m.supplier}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[#718096]">{m.category} · {m.form}</td>
                        <td className="py-3.5 px-4 font-semibold tabular-nums">{m.stock}</td>
                        <td className="py-3.5 px-4 tabular-nums">{formatETB(m.unitPrice)}</td>
                        <td className="py-3.5 px-4">
                          <Badge status={isLow ? 'Low Stock' : 'Active'}>{isLow ? 'Low Stock' : 'In Stock'}</Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => restockMedicine(m.id, 50)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg"
                          >
                            <PackagePlus className="w-3.5 h-3.5" />
                            +50
                          </button>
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

      {/* TAB 2: PRESCRIPTION QUEUE & DISPENSING */}
      {tab === 'prescriptions' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase text-[#718096]">
                  <th className="py-3 px-4">Rx ID</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Medication</th>
                  <th className="py-3 px-4">Dosage & Qty</th>
                  <th className="py-3 px-4">Prescriber</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPrescriptions.map((rx) => (
                  <tr key={rx.id} className="hover:bg-[#F7F9FA]">
                    <td className="py-3.5 px-4 font-semibold text-[#123B35] tabular-nums">{rx.id}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#253342]">{rx.patientName}</p>
                      <p className="text-[11px] text-[#718096]">{rx.patientId}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#253342]">{rx.medication}</td>
                    <td className="py-3.5 px-4 text-[#718096]">{rx.dosage} · Qty: {rx.quantity || 30}</td>
                    <td className="py-3.5 px-4 text-[#718096]">{rx.prescriber}</td>
                    <td className="py-3.5 px-4"><Badge status={rx.status} /></td>
                    <td className="py-3.5 px-4 text-right">
                      {rx.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            dispensePrescription(
                              rx.patientId,
                              rx.id,
                              rx.medication,
                              rx.quantity || 20
                            )
                          }
                          className="px-3 py-1.5 text-[11px] font-semibold text-white bg-[#123B35] rounded-lg hover:bg-[#0E2E29]"
                        >
                          Dispense (FEFO)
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

      {/* TAB 3: BATCHES & FEFO */}
      {tab === 'batches' && (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase text-[#718096]">
                  <th className="py-3 px-4">Batch #</th>
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Supplier</th>
                  <th className="py-3 px-4">Available Qty</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#123B35]">{b.batchNumber}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#253342]">{b.medicineName}</td>
                    <td className="py-3.5 px-4 text-[#718096]">{b.supplier}</td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{b.qty}</td>
                    <td className="py-3.5 px-4 tabular-nums">{b.expiryDate}</td>
                    <td className="py-3.5 px-4"><Badge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PURCHASE ORDERS & SUPPLIERS */}
      {tab === 'purchases' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => setPoOpen(true)} className="px-4 py-2 text-xs font-semibold text-white bg-[#123B35] rounded-lg">
              + Create Purchase Order
            </button>
          </div>
          <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
                  <th className="py-3 px-4">PO #</th>
                  <th className="py-3 px-4">Supplier</th>
                  <th className="py-3 px-4">Medicine & Qty</th>
                  <th className="py-3 px-4">Total Cost</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#123B35]">{po.id}</td>
                    <td className="py-3.5 px-4">{po.supplier}</td>
                    <td className="py-3.5 px-4">{po.item} × {po.qty}</td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{formatETB(po.totalCost)}</td>
                    <td className="py-3.5 px-4"><Badge status={po.status} /></td>
                    <td className="py-3.5 px-4 text-right">
                      {po.status === 'Ordered' && (
                        <button type="button" onClick={() => receivePurchaseOrder(po.id)} className="px-3 py-1 text-[11px] font-semibold text-[#123B35] bg-[#EAF5F1] rounded-lg">
                          Receive Goods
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

      {/* Add Medicine Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Medicine">
        <form onSubmit={handleAddMed} className="space-y-4 text-xs">
          <input type="text" required placeholder="Medicine Name & Strength" value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Category" value={medForm.category} onChange={(e) => setMedForm({ ...medForm, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            <input type="number" required placeholder="Unit Price (ETB)" value={medForm.unitPrice} onChange={(e) => setMedForm({ ...medForm, unitPrice: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            <input type="number" required placeholder="Initial Stock" value={medForm.stock} onChange={(e) => setMedForm({ ...medForm, stock: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
            <input type="date" value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Save</button>
          </div>
        </form>
      </Modal>

      {/* Create PO Modal */}
      <Modal isOpen={poOpen} onClose={() => setPoOpen(false)} title="Create Purchase Order" maxWidth="max-w-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addPurchaseOrder(poForm);
            setPoOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <select value={poForm.supplier} onChange={(e) => setPoForm({ ...poForm, supplier: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
            {suppliers.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
          <select value={poForm.item} onChange={(e) => setPoForm({ ...poForm, item: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg bg-white">
            {medicines.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
          <input type="number" required placeholder="Quantity" value={poForm.qty} onChange={(e) => setPoForm({ ...poForm, qty: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8E5] rounded-lg" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPoOpen(false)} className="px-3 py-2 border border-[#E2E8E5] rounded-lg">Cancel</button>
            <button type="submit" className="px-3 py-2 font-semibold text-white bg-[#123B35] rounded-lg">Submit PO</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
