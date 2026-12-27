import { useState } from 'react';
import { Save, Building2, BellRing } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

export default function SettingsPage() {
  const { clinicSettings, setClinicSettings, addToast } = useClinic();
  const [form, setForm] = useState(clinicSettings);

  const handleSave = (e) => {
    e.preventDefault();
    setClinicSettings(form);
    addToast('Clinic settings saved successfully.');
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-5">
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E8E5]">
          <Building2 className="w-5 h-5 text-[#0F4C3A]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900 font-heading">
              Clinic Profile & Operations
            </h3>
            <p className="text-xs text-slate-500">
              Displayed on patient receipts, headers, and official reports
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Clinic Name
            </label>
            <input
              type="text"
              value={form.clinicName}
              onChange={(e) => setForm({ ...form, clinicName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Primary Currency
            </label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg bg-white"
            >
              <option value="ETB">ETB — Ethiopian Birr</option>
              <option value="USD">USD — US Dollar</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Official Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Clinic Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Operating Hours
            </label>
            <input
              type="text"
              value={form.workingHours}
              onChange={(e) =>
                setForm({ ...form, workingHours: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#E2E8E5] rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E8E5]">
          <BellRing className="w-5 h-5 text-[#0F4C3A]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900 font-heading">
              System Notifications & Alerts
            </h3>
            <p className="text-xs text-slate-500">
              Configure automated operational alerts
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          {[
            {
              key: 'lowStockAlerts',
              label: 'Low pharmacy & inventory stock alerts',
              desc: 'Notify manager when items drop below minimum reorder threshold',
            },
            {
              key: 'appointmentReminders',
              label: 'Daily appointment schedule reminders',
              desc: 'Send morning summary to attending physicians',
            },
            {
              key: 'emailAlerts',
              label: 'Overdue invoice email notifications',
              desc: 'Alert billing staff when patient balances pass due date',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8E5] cursor-pointer hover:bg-[#F7F9F8]"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.label}</p>
                <p className="text-slate-500 mt-0.5">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) =>
                  setForm({ ...form, [item.key]: e.target.checked })
                }
                className="w-4 h-4 accent-[#0F4C3A]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3B2D]"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>
    </form>
  );
}
