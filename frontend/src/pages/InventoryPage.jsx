import { useState, useMemo } from 'react';
import { Search, Plus, AlertTriangle, PackagePlus } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function InventoryPage() {
  const { inventory, addInventoryItem, restockInventory } = useClinic();
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    item: '',
    category: 'Consumables',
    quantity: '50',
    minQuantity: '20',
    unit: 'Boxes',
    location: 'Central Store A',
  });

  const lowStock = inventory.filter((i) => i.quantity <= i.minQuantity);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter(
      (i) =>
        !q ||
        i.item.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [inventory, search]);

  const handleAdd = (e) => {
    e.preventDefault();
    addInventoryItem({
      ...form,
      quantity: Number(form.quantity),
      minQuantity: Number(form.minQuantity),
    });
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      {lowStock.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <span className="font-semibold">Inventory Reorder Notice:</span>{' '}
            {lowStock.map((i) => `${i.item} (${i.quantity} ${i.unit})`).join(' · ')}
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E2E8E5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medical supplies or equipment..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9F8] border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
          />
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3B2D]"
        >
          <Plus className="w-4 h-4" />
          Add Inventory Item
        </button>
      </div>

      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-[#E2E8E5] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Item ID</th>
                <th className="py-3 px-4">Supply / Equipment</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Last Restocked</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((item) => {
                const isLow = item.quantity <= item.minQuantity;
                return (
                  <tr key={item.id} className="hover:bg-[#F7F9F8]/70">
                    <td className="py-3.5 px-4 font-semibold text-[#0F4C3A] tabular-nums">
                      {item.id}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {item.item}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{item.category}</td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{item.location}</td>
                    <td className="py-3.5 px-4 text-slate-500 tabular-nums">
                      {item.lastRestocked}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={isLow ? 'Low Stock' : 'Active'}>
                        {isLow ? 'Low Stock' : 'Adequate'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => restockInventory(item.id, 10)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#0F4C3A] bg-[#E6F4EF] rounded hover:bg-[#d5ece4]"
                      >
                        <PackagePlus className="w-3.5 h-3.5" />
                        +10
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Inventory Item"
        subtitle="Track clinic consumables, lab reagents, or equipment"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={form.item}
              onChange={(e) => setForm({ ...form, item: e.target.value })}
              placeholder="e.g. Surgical Masks (Box of 50)"
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
              >
                <option value="Consumables">Consumables</option>
                <option value="Lab Supplies">Lab Supplies</option>
                <option value="Equipment">Equipment</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Unit
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-[#E2E8E5] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E8E5] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg"
            >
              Add Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
