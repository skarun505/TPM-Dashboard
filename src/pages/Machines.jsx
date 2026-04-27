import { useState } from 'react';
import { useData } from '../context/DataContext';
import StatusBadge from '../components/shared/StatusBadge';
import MachineDetailModal from '../components/machines/MachineDetailModal';
import { Search, ChevronUp, ChevronDown } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';

const STATUSES = ['all','Running','Breakdown','Attention'];

export default function Machines() {
  const { state: { rawData } } = useData();
  const { rowsPerPage = 20 } = useSettings();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sortKey, setSortKey] = useState('Machine ID');
  const [sortDir, setSortDir] = useState('asc');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = rowsPerPage;

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file to view equipment</div>;

  // OHW spare-parts workbook has no machine status rows
  if (!rawData.machines || rawData.machines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <p className="text-slate-400 font-medium">No machine status data in this file</p>
        <p className="text-slate-600 text-sm max-w-sm">
          The uploaded file contains spare parts data, not machine status records.
          Visit <a href="/spares" className="text-blue hover:underline">Search Spares</a> to browse {rawData.spares?.length || 0} parts.
        </p>
      </div>
    );
  }

  const machines = rawData.machines
    .filter(m => status === 'all' || m['Status'] === status)
    .filter(m => !search || Object.values(m).some(v => String(v).toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => {
      const av = a[sortKey] || '', bv = b[sortKey] || '';
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });

  const paged = machines.slice((page-1)*PER_PAGE, page*PER_PAGE);
  const totalPages = Math.ceil(machines.length / PER_PAGE);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ k }) => sortKey === k
    ? (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)
    : <ChevronUp size={12} className="opacity-20" />;

  const cols = ['Machine ID','Machine Name','Model','Vendor Name','Status'];

  return (
    <div className="fade-in">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search equipment..."
            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 w-56 focus:outline-none focus:border-blue" />
        </div>
        <div className="flex gap-2">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors
                ${status === s ? 'bg-blue text-white' : 'bg-card border border-border text-slate-400 hover:text-white'}`}>
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-slate-500">{machines.length} machines</span>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary text-left text-xs text-slate-500 border-b border-border">
                {cols.map(c => (
                  <th key={c} onClick={() => toggleSort(c)}
                    className="px-4 py-3 font-medium cursor-pointer hover:text-white select-none">
                    <span className="flex items-center gap-1">{c} <SortIcon k={c} /></span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.length === 0
                ? <tr><td colSpan={5} className="py-12 text-center text-slate-500">No machines found</td></tr>
                : paged.map((m, i) => (
                  <tr key={i} onClick={() => setSelected(m['Machine ID'])}
                    className="hover:bg-secondary/60 cursor-pointer transition-colors">
                    <td className="px-4 py-3 font-mono text-blue text-xs">{m['Machine ID']}</td>
                    <td className="px-4 py-3 text-white font-medium">{m['Machine Name'] || '—'}</td>
                    <td className="px-4 py-3 text-slate-400">{m['Model'] || '—'}</td>
                    <td className="px-4 py-3 text-slate-400">{m['Vendor Name'] || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={m['Status']} size="sm" /></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page===1} onClick={() => setPage(p=>p-1)}
                className="px-3 py-1.5 text-xs bg-secondary border border-border rounded-lg text-slate-400 hover:text-white disabled:opacity-30">Prev</button>
              <button disabled={page===totalPages} onClick={() => setPage(p=>p+1)}
                className="px-3 py-1.5 text-xs bg-secondary border border-border rounded-lg text-slate-400 hover:text-white disabled:opacity-30">Next</button>
            </div>
          </div>
        )}
      </div>

      <MachineDetailModal machineId={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
