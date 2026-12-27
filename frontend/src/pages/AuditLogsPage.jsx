import { useState, useMemo } from 'react';
import { Search, ScrollText } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

export default function AuditLogsPage() {
  const { auditLogs } = useClinic();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const matchesSearch =
        !q ||
        log.action.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || log.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [auditLogs, search, roleFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8E5] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action or staff member..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F9FA] border border-[#E2E8E5] rounded-lg"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E8E5] rounded-lg"
          >
            <option value="All">All Roles</option>
            <option value="Administrator">Administrator</option>
            <option value="Doctor">Doctor</option>
            <option value="Receptionist">Receptionist</option>
            <option value="Cashier">Cashier</option>
          </select>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#718096]">
          <ScrollText className="w-4 h-4 text-[#123B35]" />
          <span>{filtered.length} recorded events</span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F7F9FA] border-b border-[#E2E8E5] text-[11px] uppercase text-[#718096]">
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Event Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-[#F7F9FA]">
                <td className="py-3.5 px-4 font-mono text-[#718096] tabular-nums">{log.time}</td>
                <td className="py-3.5 px-4 font-semibold text-[#253342]">{log.actor}</td>
                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded bg-[#EAF5F1] text-[#123B35] font-medium">
                    {log.role}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-[#253342]">{log.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
