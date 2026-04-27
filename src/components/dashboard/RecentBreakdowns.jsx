import { useData } from '../../context/DataContext';
import StatusBadge from '../shared/StatusBadge';
import { format } from 'date-fns';

export default function RecentBreakdowns() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  const maintenance = rawData.maintenance || [];
  const spares      = rawData.spares      || [];

  // If we have maintenance records, show breakdown history
  if (maintenance.length > 0) {
    const breakdowns = maintenance.filter(m => m['Status'] === 'Breakdown').slice(0, 6);
    return (
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Recent Breakdowns</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-border">
                {['Machine ID','Issue','Last Breakdown','Technician','Status'].map(h => (
                  <th key={h} className="pb-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {breakdowns.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-slate-500">No breakdown records</td></tr>
              ) : breakdowns.map((m, i) => (
                <tr key={i} className="hover:bg-secondary/40 transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-blue text-xs">{m['Machine ID']}</td>
                  <td className="py-2.5 pr-4 text-slate-300 text-xs max-w-[200px] truncate">{m['Issue Details'] || '—'}</td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">
                    {m['Last Breakdown Date'] ? format(new Date(m['Last Breakdown Date']), 'dd MMM yyyy') : '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{m['Technician'] || '—'}</td>
                  <td className="py-2.5"><StatusBadge status={m['Status']} size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Spare-parts workbook: show critical spares table instead
  const criticalSpares = spares.filter(s => (s.criticalQty ?? 0) > 0).slice(0, 8);
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Critical Spare Parts</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-border">
              {['Description','Make','Specification','Installed','Critical Qty','Section'].map(h => (
                <th key={h} className="pb-2 pr-4 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {criticalSpares.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-slate-500">No critical spare records found</td></tr>
            ) : criticalSpares.map((s, i) => (
              <tr key={i} className="hover:bg-secondary/40 transition-colors">
                <td className="py-2.5 pr-4 text-slate-300 text-xs max-w-[200px] truncate" title={s.description}>{s.description || '—'}</td>
                <td className="py-2.5 pr-4 text-slate-400 text-xs">{s.make || '—'}</td>
                <td className="py-2.5 pr-4 font-mono text-blue text-xs">{s.specification || '—'}</td>
                <td className="py-2.5 pr-4 text-slate-400 text-xs text-center">{s.installedQty ?? '—'}</td>
                <td className="py-2.5 pr-4 text-red text-xs font-bold text-center">{s.criticalQty ?? '—'}</td>
                <td className="py-2.5 text-slate-500 text-xs truncate max-w-[120px]">{s._section || s._sheet || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
