import { Users as UsersIcon, UserCheck, Shield } from 'lucide-react';

const TEAM = [
  { name: 'Maintenance Supervisor', role: 'Admin', status: 'Active', access: 'Full' },
  { name: 'Line Technician A',      role: 'Technician', status: 'Active', access: 'Maintenance' },
  { name: 'Line Technician B',      role: 'Technician', status: 'Active', access: 'Maintenance' },
  { name: 'Quality Engineer',       role: 'Viewer',     status: 'Active', access: 'Read-only' },
  { name: 'Plant Manager',          role: 'Admin',      status: 'Active', access: 'Full' },
];

const roleBadge = {
  Admin:      'bg-blue/10 text-blue',
  Technician: 'bg-green-dim text-green',
  Viewer:     'bg-border text-slate-400',
};

export default function Users() {
  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-white">Team Members</h2>
          <p className="text-xs text-slate-500 mt-0.5">OHW Line — Allison Transmission</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Shield size={14} className="text-blue" />
          <span>User management is handled by your plant administrator</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Users', value: TEAM.length, icon: UsersIcon, color: 'blue' },
          { label: 'Active',      value: TEAM.filter(u => u.status === 'Active').length, icon: UserCheck, color: 'green' },
          { label: 'Admins',      value: TEAM.filter(u => u.role === 'Admin').length, icon: Shield, color: 'purple' },
        ].map(card => (
          <div key={card.label} className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl bg-${card.color}/10 flex items-center justify-center`}>
              <card.icon size={20} className={`text-${card.color}`} />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{card.label}</p>
              <p className={`text-2xl font-bold text-${card.color}`}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-secondary text-left text-xs text-slate-500 border-b border-border">
              {['Name', 'Role', 'Access Level', 'Status'].map(h => (
                <th key={h} className="px-5 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {TEAM.map((u, i) => (
              <tr key={i} className="hover:bg-secondary/40 transition-colors">
                <td className="px-5 py-3 font-medium text-white">{u.name}</td>
                <td className="px-5 py-3">
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${roleBadge[u.role]}`}>{u.role}</span>
                </td>
                <td className="px-5 py-3 text-slate-400 text-xs">{u.access}</td>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-1.5 text-xs text-green">
                    <span className="w-1.5 h-1.5 rounded-full bg-green" />
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-600 text-center mt-6">
        To add or remove users, contact your system administrator.
      </p>
    </div>
  );
}
