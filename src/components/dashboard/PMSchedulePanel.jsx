import { useData } from '../../context/DataContext';
import { format, differenceInDays } from 'date-fns';
import { Calendar } from 'lucide-react';

export default function PMSchedulePanel() {
  const { pmDueList } = useData();

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Calendar size={16} className="text-blue" />
        <h3 className="text-sm font-semibold text-white">PM Schedule</h3>
      </div>
      <div className="space-y-2">
        {pmDueList.slice(0, 5).map((m, i) => {
          const days = differenceInDays(new Date(m['Next PM Date']), new Date());
          const badge = days < 0 ? 'Overdue' : days === 0 ? 'Today' : `${days}d`;
          const badgeColor = days < 0 ? 'bg-red-dim text-red' : days <= 3 ? 'bg-yellow-dim text-yellow' : 'bg-blue-dim text-blue';
          return (
            <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary hover:bg-border/50 transition-colors">
              <div>
                <p className="text-xs font-semibold text-white">{m['Machine ID']}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{m['PM Frequency'] || 'General PM'}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500">{format(new Date(m['Next PM Date']), 'dd MMM')}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>{badge}</span>
              </div>
            </div>
          );
        })}
        {pmDueList.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No PM due in next 7 days</p>}
      </div>
    </div>
  );
}
