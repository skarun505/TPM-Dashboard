import { useData } from '../../context/DataContext';
import { Package, AlertTriangle } from 'lucide-react';

const statusStyle = {
  Running:   'bg-green-dim border-green/30 text-green hover:border-green',
  Breakdown: 'bg-red-dim border-red/50 text-red hover:border-red pulse-red',
  Attention: 'bg-yellow-dim border-yellow/30 text-yellow hover:border-yellow pulse-yellow',
  Unknown:   'bg-border border-border/50 text-slate-400',
};

export default function AndonBoard({ onMachineClick }) {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  const machines = rawData.machines || [];
  const spares   = rawData.spares   || [];

  // If we have machine data, show the Andon board
  if (machines.length > 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Andon Line Status</h3>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            {['Running','Breakdown','Attention'].map(s => (
              <span key={s} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${s === 'Running' ? 'bg-green' : s === 'Breakdown' ? 'bg-red' : 'bg-yellow'}`} />
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
          {machines.map(m => (
            <button key={m['Machine ID']}
              onClick={() => onMachineClick?.(m['Machine ID'])}
              className={`border rounded-lg p-3 text-center transition-all cursor-pointer ${statusStyle[m['Status']] || statusStyle['Unknown']}`}
            >
              <p className="text-xs font-bold truncate">{m['Machine ID']}</p>
              <p className="text-[10px] mt-1 opacity-75 truncate">{m['Status']}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Spare-parts workbook: show section breakdown instead
  const sections = [...new Set(spares.map(s => s._section).filter(Boolean))];
  const critical  = spares.filter(s => (s.criticalQty ?? 0) > 0);

  if (spares.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
          Spare Parts — Assembly Overview
        </h3>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><Package size={12} className="text-blue" /> {spares.length} parts</span>
          <span className="flex items-center gap-1.5"><AlertTriangle size={12} className="text-red" /> {critical.length} critical</span>
        </div>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2">
        {(sections.length > 0 ? sections : ['All Parts']).map(sec => {
          const secSpares = sections.length > 0 ? spares.filter(s => s._section === sec) : spares;
          const secCrit   = secSpares.filter(s => (s.criticalQty ?? 0) > 0).length;
          const isCritSec = secCrit > 0;
          return (
            <div key={sec}
              className={`border rounded-lg p-3 text-center transition-all ${isCritSec
                ? 'bg-red-dim border-red/30 text-red'
                : 'bg-green-dim border-green/30 text-green'}`}
            >
              <p className="text-xs font-bold truncate" title={sec}>{sec}</p>
              <p className="text-[10px] mt-1 opacity-75">{secSpares.length} parts · {secCrit} crit</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
