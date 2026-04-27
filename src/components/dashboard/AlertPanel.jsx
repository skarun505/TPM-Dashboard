import { useData } from '../../context/DataContext';
import { AlertTriangle, Info, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const iconMap = { critical: AlertTriangle, warning: AlertTriangle, info: Info };
const colorMap = { critical: 'text-red', warning: 'text-yellow', info: 'text-blue' };

export default function AlertPanel() {
  const { alerts } = useData();
  const navigate = useNavigate();

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Alerts</h3>
        <button onClick={() => navigate('/alerts')} className="text-xs text-blue hover:underline flex items-center gap-1">
          View All <ChevronRight size={12} />
        </button>
      </div>
      <div className="space-y-2">
        {alerts.slice(0, 5).map(a => {
          const Icon = iconMap[a.type] || Info;
          return (
            <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-secondary hover:bg-border/50 transition-colors">
              <Icon size={14} className={`mt-0.5 flex-shrink-0 ${colorMap[a.type]}`} />
              <div className="min-w-0">
                <p className={`text-xs font-semibold ${colorMap[a.type]}`}>{a.machineId} — {a.type.toUpperCase()}</p>
                <p className="text-xs text-slate-400 mt-0.5">{a.message}</p>
              </div>
            </div>
          );
        })}
        {alerts.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No active alerts</p>}
      </div>
    </div>
  );
}
