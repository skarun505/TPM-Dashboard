import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import StatusBadge from '../components/shared/StatusBadge';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import { getDaysUntil } from '../utils/calculations';
import { useSettings } from '../hooks/useSettings';

const FILTERS = ['All','Breakdown','Attention','Running','PM Due'];

export default function Maintenance() {
  const { state: { rawData } } = useData();
  const { rowsPerPage = 20, pmAlertDays = 7 } = useSettings();
  const location = useLocation();
  const [filter, setFilter] = useState(location.pathname === '/pm-schedule' ? 'PM Due' : 'All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = rowsPerPage;

  useEffect(() => {
    setFilter(location.pathname === '/pm-schedule' ? 'PM Due' : 'All');
    setPage(1);
  }, [location.pathname]);

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file</div>;

  const maintenance = rawData.maintenance || [];

  // OHW spare-parts workbook has no maintenance records
  if (maintenance.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <p className="text-slate-400 font-medium">No maintenance records in this file</p>
        <p className="text-slate-600 text-sm max-w-sm">
          The uploaded file contains spare parts data.
          Visit <a href="/spares" className="text-blue hover:underline">Search Spares</a> to browse {rawData.spares?.length || 0} parts.
        </p>
      </div>
    );
  }

  const rows = maintenance.filter(m => {
    if (filter === 'PM Due') {
      const d = getDaysUntil(m['Next PM Date']);
      if (d === null || d > pmAlertDays) return false;
    } else if (filter !== 'All' && m['Status'] !== filter) return false;

    if (search) return Object.values(m).some(v => String(v).toLowerCase().includes(search.toLowerCase()));
    return true;
  });

  const paged = rows.slice((page-1)*PER_PAGE, page*PER_PAGE);
  const totalPages = Math.ceil(rows.length / PER_PAGE);
  const fmtDate = (d) => d ? format(new Date(d), 'dd MMM yyyy') : '—';

  return (
    <div className="fade-in">
      <div className="flex flex-wrap gap-3 mb-5 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search..."
            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 w-52 focus:outline-none focus:border-blue" />
        </div>
        <div className="flex gap-2">
          {FILTERS.map(f => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors
                ${filter === f ? 'bg-blue text-white' : 'bg-card border border-border text-slate-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-slate-500">{rows.length} records</span>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-secondary text-left text-slate-500 border-b border-border">
                {['Machine ID','Status','Last Breakdown','Issue','PM Frequency','Next PM','Technician','Remarks'].map(h => (
                  <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.length === 0
                ? <tr><td colSpan={8} className="py-12 text-center text-slate-500">No records</td></tr>
                : paged.map((m, i) => {
                  const pmDays = getDaysUntil(m['Next PM Date']);
                  const rowBg = m['Status'] === 'Breakdown' ? 'bg-red-dim/20' : m['Status'] === 'Attention' ? 'bg-yellow-dim/20' : '';
                  return (
                    <tr key={i} className={`hover:bg-secondary/60 transition-colors ${rowBg}`}>
                      <td className="px-4 py-3 font-mono text-blue">{m['Machine ID']}</td>
                      <td className="px-4 py-3"><StatusBadge status={m['Status']} size="sm" /></td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{fmtDate(m['Last Breakdown Date'])}</td>
                      <td className="px-4 py-3 text-slate-300 max-w-[200px] truncate">{m['Issue Details'] || '—'}</td>
                      <td className="px-4 py-3 text-slate-400">{m['PM Frequency'] || '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {m['Next PM Date']
                          ? <span className={`flex items-center gap-1.5 ${pmDays !== null && pmDays <= 3 ? 'text-red' : pmDays <= 7 ? 'text-yellow' : 'text-slate-400'}`}>
                              {fmtDate(m['Next PM Date'])}
                              {pmDays !== null && pmDays <= 7 && <span className="text-[10px] bg-yellow-dim text-yellow px-1.5 py-0.5 rounded-full">{pmDays}d</span>}
                            </span>
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{m['Technician'] || '—'}</td>
                      <td className="px-4 py-3 text-slate-500 max-w-[150px] truncate">{m['Remarks'] || '—'}</td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page===1} onClick={() => setPage(p=>p-1)}
                className="px-3 py-1.5 text-xs bg-secondary border border-border rounded-lg text-slate-400 disabled:opacity-30">Prev</button>
              <button disabled={page===totalPages} onClick={() => setPage(p=>p+1)}
                className="px-3 py-1.5 text-xs bg-secondary border border-border rounded-lg text-slate-400 disabled:opacity-30">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
