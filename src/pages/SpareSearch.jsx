import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, Filter, Package, ChevronDown, AlertCircle, Database, Upload } from 'lucide-react';
import { SPARE_PARTS, MACHINE_LIST } from '../data/sparesData';
import { useData } from '../context/DataContext';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const highlight = (text = '', query = '') => {
  if (!query || !text) return String(text || '');
  const safeText = String(text);
  const parts = safeText.split(new RegExp(`(${escapeRegex(query)})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} style={{ background: '#fbbf24', color: '#0f1117', borderRadius: 2, padding: '0 2px' }}>{part}</mark>
      : part
  );
};

// Normalize an uploaded spare (from parseExcel) into the same shape as sparesData.js
const normalizeUploaded = (s, idx) => ({
  id:           `upload-${idx}`,
  machine:      s._section || s._sheetTitle || s._sheet || 'Uploaded',
  description:  s.description  || '',
  make:         s.make          || '',
  specification:s.specification || '',
  installedQty: s.installedQty  ?? null,
  criticalQty:  s.criticalQty   ?? null,
  allisonPartNo: s.specification || s.remarks || 'N/A',  // specification = part number in OHW workbook
  category:     'Uploaded',
  _source:      'upload',
});

const QUICK_SEARCHES = ['PLC', 'Relay', 'Hydraulic Valve', 'SMPS', 'Proximity Sensor', 'Contactor', 'HMI', 'Motor'];

export default function SpareSearch() {
  const { state: { rawData, filters }, dispatch: globalDispatch } = useData();

  // Merge embedded + uploaded spares
  const allParts = useMemo(() => {
    const uploadedSpares = rawData?.spares?.map(normalizeUploaded) || [];
    // Deduplicate by description+specification between static and uploaded
    const staticSet = new Set(SPARE_PARTS.map(p => `${p.description}|${p.specification}`.toLowerCase()));
    const uniqueUploaded = uploadedSpares.filter(p =>
      !staticSet.has(`${p.description}|${p.specification}`.toLowerCase())
    );
    return [...SPARE_PARTS, ...uniqueUploaded];
  }, [rawData]);

  const CATEGORIES   = useMemo(() => ['All', ...new Set(allParts.map(p => p.category))].sort(), [allParts]);
  const machineList  = useMemo(() => {
    const extra = [...new Set(allParts.filter(p => p._source === 'upload').map(p => p.machine))];
    return [...MACHINE_LIST, ...extra.filter(m => !MACHINE_LIST.includes(m))];
  }, [allParts]);

  // Sync local query with global Topbar search
  const globalQ = filters?.search || '';
  const [query, setQuery]           = useState(globalQ);
  const [machine, setMachine]       = useState('All');
  const [category, setCategory]     = useState('All');
  const [criticalOnly, setCritical] = useState(false);
  const [results, setResults]       = useState([]);
  const [searched, setSearched]     = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'static' | 'upload'
  const inputRef = useRef(null);

  // Keep local query in sync with global Topbar search
  useEffect(() => {
    if (globalQ && globalQ !== query) {
      setQuery(globalQ);
    }
  }, [globalQ, query]); // query in deps prevents stale closure

  // Push local query back to global search so Topbar counter updates
  const handleQueryChange = (val) => {
    setQuery(val);
    globalDispatch({ type: 'SET_FILTER', payload: { search: val } });
  };

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!query.trim() && machine === 'All' && category === 'All' && !criticalOnly && sourceFilter === 'all') {
        setResults([]); setSearched(false); return;
      }
      const q = query.toLowerCase().trim();
      const filtered = allParts.filter(p => {
        const matchQuery    = !q || [p.description, p.make, p.specification, p.allisonPartNo, p.category]
          .some(f => String(f || '').toLowerCase().includes(q));
        const matchMachine  = machine === 'All' || p.machine === machine;
        const matchCategory = category === 'All' || p.category === category;
        const matchCritical = !criticalOnly || (p.criticalQty && p.criticalQty > 0);
        const matchSource   = sourceFilter === 'all'
          || (sourceFilter === 'upload' && p._source === 'upload')
          || (sourceFilter === 'static' && p._source !== 'upload');
        return matchQuery && matchMachine && matchCategory && matchCritical && matchSource;
      });
      setResults(filtered);
      setSearched(true);
    }, 180);
    return () => clearTimeout(t);
  }, [query, machine, category, criticalOnly, sourceFilter, allParts]);

  const clearAll = () => {
    setQuery(''); setMachine('All'); setCategory('All'); setCritical(false);
    setSourceFilter('all'); setResults([]); setSearched(false);
    globalDispatch({ type: 'SET_FILTER', payload: { search: '' } });
    inputRef.current?.focus();
  };

  const selectCls = 'bg-card border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue appearance-none';
  const uploadedCount = rawData?.spares?.length || 0;

  return (
    <div className="fade-in max-w-5xl mx-auto">

      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-blue/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Package size={28} className="text-blue" />
        </div>
        <h1 className="text-xl font-semibold text-white">Search Spare Parts</h1>
        <p className="text-slate-500 text-sm mt-1">
          OHW Assembly Line — {allParts.length} parts indexed across {machineList.length} machines
        </p>
        {/* Source Badges */}
        <div className="flex items-center justify-center gap-3 mt-3">
          <span className="flex items-center gap-1.5 text-xs bg-card border border-border px-3 py-1.5 rounded-full text-slate-400">
            <Database size={12} className="text-blue" />
            {SPARE_PARTS.length} built-in
          </span>
          <span className={`flex items-center gap-1.5 text-xs border px-3 py-1.5 rounded-full ${
            uploadedCount > 0 ? 'bg-green-dim border-green/30 text-green' : 'bg-card border-border text-slate-600'
          }`}>
            <Upload size={12} />
            {uploadedCount > 0 ? `${uploadedCount} from Excel` : 'No file uploaded'}
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => handleQueryChange(e.target.value)}
          placeholder="Search by part name, make, model number, specification..."
          className="w-full bg-card border-2 border-border rounded-xl pl-12 pr-12 py-4 text-white text-base placeholder-slate-500 focus:outline-none focus:border-blue transition-colors"
        />
        {query && (
          <button onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Toggle Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button onClick={() => setShowFilters(f => !f)}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white bg-card border border-border rounded-lg px-3 py-2 transition-colors">
            <Filter size={14} />
            Filters
            <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {/* Source toggle chips */}
          {['all','static','upload'].map(s => (
            <button key={s} onClick={() => setSourceFilter(s)}
              className={`text-xs px-3 py-2 rounded-lg border transition-colors ${
                sourceFilter === s
                  ? 'bg-blue text-white border-blue'
                  : 'bg-card text-slate-400 border-border hover:border-blue'
              }`}>
              {s === 'all' ? 'All Sources' : s === 'static' ? 'Built-in' : 'Uploaded'}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer select-none">
          <input type="checkbox" checked={criticalOnly} onChange={e => setCritical(e.target.checked)}
            className="w-4 h-4 accent-yellow rounded" />
          <span className="text-yellow-400">Critical Parts Only</span>
        </label>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4 fade-in">
          <div>
            <label className="block text-xs text-slate-500 mb-1.5">Filter by Machine</label>
            <div className="relative">
              <select value={machine} onChange={e => setMachine(e.target.value)} className={`${selectCls} w-full pr-8`}>
                <option value="All">All Machines</option>
                {machineList.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1.5">Filter by Category</label>
            <div className="relative">
              <select value={category} onChange={e => setCategory(e.target.value)} className={`${selectCls} w-full pr-8`}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      {searched && (
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-slate-400">
            {results.length === 0
              ? 'No parts found'
              : <><span className="text-white font-semibold">{results.length}</span> part{results.length !== 1 ? 's' : ''} found</>
            }
            {query && <span className="text-slate-600"> for "{query}"</span>}
          </p>
          <button onClick={clearAll} className="text-xs text-blue hover:underline">Clear all</button>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map(part => (
            <div key={part.id}
              className={`bg-card border rounded-xl p-4 hover:border-blue/40 transition-colors ${
                part._source === 'upload' ? 'border-green/20' : 'border-border'
              }`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-white font-semibold text-sm">{highlight(part.description, query)}</p>
                    {part.criticalQty > 0 && (
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-bold">CRITICAL</span>
                    )}
                    <span className="text-[10px] bg-blue/10 text-blue px-2 py-0.5 rounded-full">{part.category}</span>
                    {part._source === 'upload' && (
                      <span className="text-[10px] bg-green-dim text-green px-2 py-0.5 rounded-full">Excel</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mb-0.5">
                    <span className="text-slate-500">Make: </span>{highlight(part.make, query) || '—'}
                    {part.specification && <> &nbsp;|&nbsp; <span className="text-slate-500">Spec: </span>{highlight(part.specification, query)}</>}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{part.machine}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <div className="bg-secondary border border-border rounded-lg px-3 py-2 text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Allison Store Part No.</p>
                    <p className={`text-sm font-mono font-bold ${
                      (!part.allisonPartNo || part.allisonPartNo === 'INMSXXXXX' || part.allisonPartNo === 'N/A')
                        ? 'text-slate-500' : 'text-green-400'
                    }`}>
                      {highlight(part.allisonPartNo || 'N/A', query)}
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span>Installed: <span className="text-white">{part.installedQty ?? '—'}</span></span>
                    {part.criticalQty && <span>Critical Qty: <span className="text-yellow-400">{part.criticalQty}</span></span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {searched && results.length === 0 && (
        <div className="text-center py-16">
          <AlertCircle size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No spare parts found</p>
          <p className="text-slate-600 text-sm mt-1">Try a different keyword or clear filters</p>
          <button onClick={clearAll} className="mt-4 px-4 py-2 bg-blue text-white text-sm rounded-lg">Clear Search</button>
        </div>
      )}

      {/* Empty State */}
      {!searched && (
        <div className="text-center py-16 text-slate-600">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Start typing to search spare parts</p>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-lg mx-auto">
            {QUICK_SEARCHES.map(s => (
              <button key={s} onClick={() => setQuery(s)}
                className="bg-card border border-border rounded-lg px-3 py-2 text-xs text-slate-400 hover:text-blue hover:border-blue transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
