import { useState } from 'react';
import { useData } from '../context/DataContext';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

const typeConfig = {
  critical: { icon: AlertTriangle, color: 'text-red',    bg: 'bg-red-dim',    label: 'Critical' },
  warning:  { icon: AlertTriangle, color: 'text-yellow', bg: 'bg-yellow-dim', label: 'Warning' },
  info:     { icon: Info,          color: 'text-blue',   bg: 'bg-blue-dim',   label: 'Info' },
};

export default function Alerts() {
  const { alerts } = useData();
  const [filter, setFilter] = useState('all');
  const [acked, setAcked] = useState(new Set());

  const filtered = alerts.filter(a => filter === 'all' || a.type === filter);

  return (
    <div className="fade-in max-w-3xl">
      <div className="flex gap-2 mb-5">
        {['all','critical','warning','info'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors
              ${filter === f ? 'bg-blue text-white' : 'bg-card border border-border text-slate-400 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && <p className="text-slate-500 text-sm text-center py-20">No alerts found</p>}
        {filtered.map(a => {
          const cfg = typeConfig[a.type] || typeConfig['info'];
          const isAcked = acked.has(a.id);
          return (
            <div key={a.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-all
              ${isAcked ? 'opacity-40 border-border bg-secondary' : `border-border bg-card hover:bg-secondary`}`}>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                <cfg.icon size={16} className={cfg.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-semibold ${cfg.color}`}>{a.machineId}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                </div>
                <p className="text-sm text-slate-300 mt-0.5">{a.message}</p>
                <p className="text-xs text-slate-500 mt-1">{format(a.time, 'dd MMM yyyy · hh:mm aa')}</p>
              </div>
              {!isAcked && (
                <button onClick={() => setAcked(s => new Set([...s, a.id]))}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-green border border-border rounded-lg px-2 py-1.5 transition-colors">
                  <CheckCircle size={12} /> Ack
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
