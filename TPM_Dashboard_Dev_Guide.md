# TPM Dashboard — Complete Development Guide
> Copy each file exactly into your project. Module by module, top to bottom.
> Stack: React 18 + Vite + Tailwind CSS + Recharts + SheetJS + Lucide React

---

## STEP 0 — Run these commands first

```bash
npm create vite@latest tpm-dashboard -- --template react
cd tpm-dashboard
npm install recharts xlsx lucide-react date-fns react-hot-toast @headlessui/react react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

## MODULE 1 — `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:   '#0f1117',
        secondary: '#1a1d2e',
        card:      '#1e2235',
        border:    '#2a2d3e',
        green:  { DEFAULT: '#22c55e', dim: '#166534' },
        red:    { DEFAULT: '#ef4444', dim: '#7f1d1d' },
        yellow: { DEFAULT: '#f59e0b', dim: '#78350f' },
        blue:   { DEFAULT: '#3b82f6', dim: '#1e3a5f' },
        purple: { DEFAULT: '#8b5cf6', dim: '#4c1d95' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
}
```

---

## MODULE 2 — `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  background-color: #0f1117;
  color: #f1f5f9;
  font-family: 'Inter', sans-serif;
  overflow-x: hidden;
}

::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: #1a1d2e; }
::-webkit-scrollbar-thumb { background: #2a2d3e; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #3b82f6; }

@keyframes pulse-red {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
  50%       { box-shadow: 0 0 0 8px rgba(239,68,68,0); }
}
@keyframes pulse-yellow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.4); }
  50%       { box-shadow: 0 0 0 8px rgba(245,158,11,0); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes countUp {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.pulse-red    { animation: pulse-red 1.8s infinite; }
.pulse-yellow { animation: pulse-yellow 2.2s infinite; }
.fade-in      { animation: fadeIn 0.2s ease; }

.sidebar-collapsed .nav-label,
.sidebar-collapsed .sidebar-footer-text { display: none; }
.sidebar-collapsed { width: 64px !important; }

@media print {
  .sidebar, .topbar, .no-print { display: none !important; }
  .main-content { margin: 0 !important; padding: 0 !important; }
  body { background: white !important; color: black !important; }
}
```

---

## MODULE 3 — `src/utils/excelParser.js`

```js
import * as XLSX from 'xlsx';

const toRows = (sheet) => {
  if (!sheet) return [];
  const raw = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  return raw.map(row => {
    const clean = {};
    Object.keys(row).forEach(k => { clean[k.trim()] = typeof row[k] === 'string' ? row[k].trim() : row[k]; });
    return clean;
  });
};

const normalizeStatus = (s = '') => {
  const v = s.toLowerCase().trim();
  if (v.includes('break')) return 'Breakdown';
  if (v.includes('attention') || v.includes('warn')) return 'Attention';
  if (v.includes('run')) return 'Running';
  return s || 'Unknown';
};

const parseDate = (v) => {
  if (!v) return null;
  if (v instanceof Date) return v;
  if (typeof v === 'number') return XLSX.SSF.parse_date_code(v) ? new Date((v - 25569) * 86400 * 1000) : null;
  const d = new Date(v);
  return isNaN(d) ? null : d;
};

export const parseTPMExcel = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'binary', cellDates: true });
        const g = (name) => toRows(wb.Sheets[name]);

        const machines = g('Machines').map(r => ({
          ...r,
          Status: normalizeStatus(r['Status']),
        }));

        const maintenance = g('Maintenance').map(r => ({
          ...r,
          Status: normalizeStatus(r['Status']),
          'Last Breakdown Date': parseDate(r['Last Breakdown Date']),
          'Next PM Date':        parseDate(r['Next PM Date']),
          'Service Date':        parseDate(r['Service Date']),
          Downtime: parseInt(r['Downtime'] || r['MTTR'] || 0) || 0,
          MTTR:     parseInt(r['MTTR'] || r['Downtime'] || 0) || 0,
        }));

        const breakdowns = machines.filter(m => m['Status'] === 'Breakdown').length;
        const attention  = machines.filter(m => m['Status'] === 'Attention').length;
        const running    = machines.filter(m => m['Status'] === 'Running').length;
        const mttrVals   = maintenance.filter(m => m.MTTR > 0).map(m => m.MTTR);
        const mttrAvg    = mttrVals.length ? Math.round(mttrVals.reduce((a,b) => a+b,0) / mttrVals.length) : 0;
        const mtbfAvg    = breakdowns > 0 ? Math.round((machines.length * 8) / breakdowns) : 0;

        resolve({
          machines,
          installedItems: g('Installed_Items'),
          maintenance,
          motorDetails:   g('Motor_Details'),
          pressDetails:   g('Press_Details'),
          servoPress:     g('Servo_Press'),
          hmiDetails:     g('HMI_Details'),
          ioModules:      g('IO_Modules'),
          meta: {
            fileName: file.name,
            uploadedAt: new Date(),
            totalMachines: machines.length,
            totalBreakdowns: breakdowns,
            totalAttention: attention,
            totalRunning: running,
            mttrAvg,
            mtbfAvg,
          },
        });
      } catch (err) {
        reject(new Error('Failed to parse Excel: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsBinaryString(file);
  });
```

---

## MODULE 4 — `src/utils/exportHelper.js`

```js
import * as XLSX from 'xlsx';

export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data?.length) return;
  const headers = Object.keys(data[0]);
  const csv = [headers.join(','), ...data.map(row =>
    headers.map(h => JSON.stringify(row[h] ?? '')).join(',')
  )].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
};

export const exportToExcel = (sheets, filename = 'TPM_Export.xlsx') => {
  const wb = XLSX.utils.book_new();
  sheets.forEach(({ name, data }) => {
    if (data?.length) {
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    }
  });
  XLSX.writeFile(wb, filename);
};

export const exportToPDF = (title = 'TPM Report') => {
  document.title = title;
  window.print();
};
```

---

## MODULE 5 — `src/utils/calculations.js`

```js
import { differenceInDays } from 'date-fns';

export const getDaysUntil = (date) => {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
};

export const getPMStatus = (nextPMDate) => {
  const days = getDaysUntil(nextPMDate);
  if (days === null) return 'unknown';
  if (days < 0)  return 'overdue';
  if (days <= 3) return 'critical';
  if (days <= 7) return 'due-soon';
  return 'ok';
};

export const generateAlerts = (machines = [], maintenance = []) => {
  const alerts = [];
  machines.forEach(m => {
    if (m['Status'] === 'Breakdown') {
      alerts.push({ id: `bd-${m['Machine ID']}`, type: 'critical', machineId: m['Machine ID'], machineName: m['Machine Name'] || m['Machine ID'], message: 'Machine in Breakdown state', time: new Date() });
    }
    if (m['Status'] === 'Attention') {
      alerts.push({ id: `at-${m['Machine ID']}`, type: 'warning', machineId: m['Machine ID'], machineName: m['Machine Name'] || m['Machine ID'], message: 'Needs attention', time: new Date() });
    }
  });
  maintenance.forEach(m => {
    const st = getPMStatus(m['Next PM Date']);
    if (st === 'overdue') alerts.push({ id: `pm-ov-${m['Machine ID']}`, type: 'critical', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM overdue!', time: new Date() });
    else if (st === 'critical') alerts.push({ id: `pm-cr-${m['Machine ID']}`, type: 'warning', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM due within 3 days', time: new Date() });
    else if (st === 'due-soon') alerts.push({ id: `pm-ds-${m['Machine ID']}`, type: 'info', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM due within 7 days', time: new Date() });
  });
  return alerts;
};
```

---

## MODULE 6 — `src/context/DataContext.jsx`

```jsx
import { createContext, useContext, useReducer, useMemo } from 'react';
import { generateAlerts } from '../utils/calculations';

const DataContext = createContext(null);

const init = {
  rawData: null,
  isLoaded: false,
  filters: { status: 'all', search: '', dateFrom: null, dateTo: null },
  selectedMachineId: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, rawData: action.payload, isLoaded: true, selectedMachineId: null };
    case 'CLEAR_DATA':
      return { ...init };
    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SELECT_MACHINE':
      return { ...state, selectedMachineId: action.payload };
    default:
      return state;
  }
};

export const DataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, init);

  const derived = useMemo(() => {
    if (!state.rawData) return { filteredMachines: [], machineById: new Map(), alerts: [], pmDueList: [] };
    const { machines, maintenance } = state.rawData;
    const { status, search } = state.filters;

    const filteredMachines = machines.filter(m => {
      const matchStatus = status === 'all' || m['Status'] === status;
      const q = search.toLowerCase();
      const matchSearch = !q ||
        (m['Machine ID'] || '').toLowerCase().includes(q) ||
        (m['Machine Name'] || '').toLowerCase().includes(q) ||
        (m['Model'] || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });

    const machineById = new Map(machines.map(m => [m['Machine ID'], m]));
    const alerts = generateAlerts(machines, maintenance);

    const today = new Date();
    const pmDueList = maintenance
      .filter(m => m['Next PM Date'] && (new Date(m['Next PM Date']) - today) / 86400000 <= 7)
      .sort((a, b) => new Date(a['Next PM Date']) - new Date(b['Next PM Date']));

    return { filteredMachines, machineById, alerts, pmDueList };
  }, [state.rawData, state.filters]);

  return (
    <DataContext.Provider value={{ state, dispatch, ...derived }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
};
```

---

## MODULE 7 — `src/hooks/useShortcuts.js`

```js
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const useShortcuts = ({ onUpload, onSearch, onToggleSidebar, onShowHelp }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      const ctrl  = e.ctrlKey || e.metaKey;
      const alt   = e.altKey;
      const shift = e.shiftKey;
      const key   = e.key.toLowerCase();

      // Navigation
      if (alt && key === '1') { e.preventDefault(); navigate('/'); }
      if (alt && key === '2') { e.preventDefault(); navigate('/andon'); }
      if (alt && key === '3') { e.preventDefault(); navigate('/machines'); }
      if (alt && key === '4') { e.preventDefault(); navigate('/maintenance'); }
      if (alt && key === '5') { e.preventDefault(); navigate('/pm-schedule'); }
      if (alt && key === '6') { e.preventDefault(); navigate('/reports'); }
      if (alt && key === '7') { e.preventDefault(); navigate('/alerts'); }
      if (alt && key === '8') { e.preventDefault(); navigate('/settings'); }

      // Actions
      if (ctrl && !shift && key === 'o') { e.preventDefault(); onUpload?.(); }
      if (ctrl && !shift && key === 'k') { e.preventDefault(); onSearch?.(); }
      if (ctrl && !shift && key === 'b') { e.preventDefault(); onToggleSidebar?.(); }
      if (key === '?') { e.preventDefault(); onShowHelp?.(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate, onUpload, onSearch, onToggleSidebar, onShowHelp]);
};

export const SHORTCUT_LIST = [
  { group: 'Navigation', keys: [
    { keys: 'Alt+1', desc: 'Dashboard' },
    { keys: 'Alt+2', desc: 'Andon View' },
    { keys: 'Alt+3', desc: 'Equipment' },
    { keys: 'Alt+4', desc: 'Maintenance' },
    { keys: 'Alt+5', desc: 'PM Schedule' },
    { keys: 'Alt+6', desc: 'KPI Reports' },
    { keys: 'Alt+7', desc: 'Alerts' },
    { keys: 'Alt+8', desc: 'Settings' },
  ]},
  { group: 'Actions', keys: [
    { keys: 'Ctrl+O', desc: 'Upload new file' },
    { keys: 'Ctrl+K', desc: 'Global search' },
    { keys: 'Ctrl+B', desc: 'Toggle sidebar' },
    { keys: 'Ctrl+E', desc: 'Export PDF' },
    { keys: 'Ctrl+Shift+E', desc: 'Export Excel' },
    { keys: 'Ctrl+P', desc: 'Print machine detail' },
    { keys: '?', desc: 'Show shortcuts' },
    { keys: 'Esc', desc: 'Close modal' },
  ]},
  { group: 'Table', keys: [
    { keys: '↑ ↓', desc: 'Navigate rows' },
    { keys: 'Enter', desc: 'Open detail' },
    { keys: 'Ctrl+F', desc: 'Focus filter' },
    { keys: 'Ctrl+1–5', desc: 'Quick status filter' },
  ]},
];
```

---

## MODULE 8 — `src/components/shared/StatusBadge.jsx`

```jsx
const cfg = {
  Running:   { bg: 'bg-green-dim', text: 'text-green', dot: 'bg-green', pulse: '' },
  Breakdown: { bg: 'bg-red-dim',   text: 'text-red',   dot: 'bg-red',   pulse: 'pulse-red' },
  Attention: { bg: 'bg-yellow-dim',text: 'text-yellow', dot: 'bg-yellow',pulse: 'pulse-yellow' },
  'PM Due':  { bg: 'bg-blue-dim',  text: 'text-blue',  dot: 'bg-blue',  pulse: '' },
  Overdue:   { bg: 'bg-red-dim',   text: 'text-red',   dot: 'bg-red',   pulse: 'pulse-red' },
  Unknown:   { bg: 'bg-border',    text: 'text-slate-400', dot: 'bg-slate-400', pulse: '' },
};

export default function StatusBadge({ status = 'Unknown', size = 'md' }) {
  const c = cfg[status] || cfg['Unknown'];
  const sz = size === 'sm' ? 'text-[10px] px-2 py-0.5' : size === 'lg' ? 'text-sm px-4 py-1.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${c.bg} ${c.text} ${sz}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${c.pulse}`} />
      {status}
    </span>
  );
}
```

---

## MODULE 9 — `src/components/shared/Modal.jsx`

```jsx
import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, size = 'lg' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm fade-in"
         onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bg-card border border-border rounded-xl w-full ${widths[size]} max-h-[90vh] flex flex-col shadow-2xl`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-border transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
```

---

## MODULE 10 — `src/components/shared/ShortcutPanel.jsx`

```jsx
import Modal from './Modal';
import { SHORTCUT_LIST } from '../../hooks/useShortcuts';

const KeyBadge = ({ k }) => (
  <span className="inline-flex items-center gap-1">
    {k.split('+').map((part, i) => (
      <span key={i} className="inline-block bg-secondary border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
        {part}
      </span>
    ))}
  </span>
);

export default function ShortcutPanel({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Keyboard Shortcuts" size="md">
      <div className="grid grid-cols-1 gap-6">
        {SHORTCUT_LIST.map(group => (
          <div key={group.group}>
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">{group.group}</p>
            <div className="space-y-2">
              {group.keys.map(s => (
                <div key={s.keys} className="flex items-center justify-between py-1.5 border-b border-border/50">
                  <span className="text-sm text-slate-300">{s.desc}</span>
                  <KeyBadge k={s.keys} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
```

---

## MODULE 11 — `src/components/upload/FileUploadZone.jsx`

```jsx
import { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2 } from 'lucide-react';
import { parseTPMExcel } from '../../utils/excelParser';
import { useData } from '../../context/DataContext';
import toast from 'react-hot-toast';

export default function FileUploadZone() {
  const { dispatch } = useData();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.xlsx')) {
      toast.error('Please upload a .xlsx file only'); return;
    }
    setLoading(true);
    try {
      const data = await parseTPMExcel(file);
      dispatch({ type: 'SET_DATA', payload: data });
      toast.success(`✓ ${data.meta.totalMachines} machines loaded from ${file.name}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary p-6">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-dim rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileSpreadsheet size={32} className="text-blue" />
          </div>
          <h1 className="text-2xl font-semibold text-white mb-2">TPM Dashboard</h1>
          <p className="text-slate-400 text-sm">Off Highway Assembly — Allison Transmission</p>
        </div>

        <div
          onClick={() => !loading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${dragging ? 'border-blue bg-blue-dim' : 'border-border hover:border-blue/50 hover:bg-secondary/50'}`}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="text-blue animate-spin" />
              <p className="text-slate-300 font-medium">Parsing Excel file...</p>
              <p className="text-slate-500 text-sm">Reading all 8 sheets</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Upload size={40} className="text-slate-500" />
              <p className="text-white font-medium">Drop your Excel file here</p>
              <p className="text-slate-400 text-sm">or click to browse</p>
              <span className="mt-2 px-4 py-2 bg-blue text-white text-sm rounded-lg">
                Choose .xlsx file
              </span>
            </div>
          )}
        </div>

        <input ref={inputRef} type="file" accept=".xlsx" className="hidden"
          onChange={(e) => handleFile(e.target.files[0])} />

        <div className="mt-6 bg-secondary rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Required Sheets</p>
          <div className="grid grid-cols-2 gap-1.5">
            {['Machines','Installed_Items','Maintenance','Motor_Details','Press_Details','Servo_Press','HMI_Details','IO_Modules']
              .map(s => (
                <div key={s} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue" />
                  {s}
                </div>
              ))}
          </div>
        </div>
        <p className="text-center text-xs text-slate-600 mt-4">Press Ctrl+O anytime to upload a new file</p>
      </div>
    </div>
  );
}
```

---

## MODULE 12 — `src/components/layout/Sidebar.jsx`

```jsx
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Monitor, Settings2, AlertTriangle, CalendarClock,
  BarChart3, Bell, Users, Settings, LogOut, ChevronLeft, ChevronRight,
  Factory
} from 'lucide-react';
import { useData } from '../../context/DataContext';

const navItems = [
  { to: '/',             icon: LayoutDashboard, label: 'Dashboard',   shortcut: 'Alt+1' },
  { to: '/andon',        icon: Monitor,          label: 'Andon View',  shortcut: 'Alt+2' },
  { to: '/machines',     icon: Settings2,        label: 'Equipment',   shortcut: 'Alt+3' },
  { to: '/maintenance',  icon: AlertTriangle,    label: 'Breakdown',   shortcut: 'Alt+4' },
  { to: '/pm-schedule',  icon: CalendarClock,    label: 'PM Schedule', shortcut: 'Alt+5' },
  { to: '/reports',      icon: BarChart3,        label: 'KPI Reports', shortcut: 'Alt+6' },
  { to: '/alerts',       icon: Bell,             label: 'Alerts',      shortcut: 'Alt+7', badge: true },
  { to: '/users',        icon: Users,            label: 'Users',       shortcut: 'Alt+8' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { alerts } = useData();
  const alertCount = alerts.filter(a => a.type === 'critical').length;

  return (
    <aside className={`flex flex-col bg-secondary border-r border-border h-screen sticky top-0 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border min-h-[64px]">
        <div className="w-9 h-9 bg-blue rounded-lg flex items-center justify-center flex-shrink-0">
          <Factory size={18} className="text-white" />
        </div>
        {!collapsed && <span className="font-semibold text-white text-sm leading-tight">TPM System</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-colors relative group
               ${isActive ? 'bg-blue/20 text-blue border-l-2 border-blue' : 'text-slate-400 hover:text-white hover:bg-border'}`
            }>
            <item.icon size={18} className="flex-shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 nav-label">{item.label}</span>
                {item.badge && alertCount > 0 && (
                  <span className="bg-red text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {alertCount}
                  </span>
                )}
              </>
            )}
            {collapsed && (
              <span className="absolute left-16 bg-card border border-border text-white text-xs rounded-lg px-2 py-1 
                               opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-lg">
                {item.label} <span className="text-slate-500">({item.shortcut})</span>
              </span>
            )}
          </NavLink>
        ))}

        <div className="h-px bg-border mx-4 my-3" />

        <NavLink to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-colors
             ${isActive ? 'bg-blue/20 text-blue' : 'text-slate-400 hover:text-white hover:bg-border'}`
          }>
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <button className="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm text-slate-400 hover:text-red hover:bg-border w-full transition-colors">
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </nav>

      {/* Plant Info */}
      {!collapsed && (
        <div className="border-t border-border p-4">
          <p className="text-xs text-slate-500 sidebar-footer-text">PLANT</p>
          <p className="text-xs text-white font-medium mt-1 sidebar-footer-text">Off Highway Assembly</p>
          <p className="text-xs text-slate-500 sidebar-footer-text">Allison Transmission</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green" />
            <span className="text-xs text-green sidebar-footer-text">System Online</span>
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      <button onClick={onToggle}
        className="flex items-center justify-center h-10 border-t border-border text-slate-400 hover:text-white hover:bg-border transition-colors">
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
```

---

## MODULE 13 — `src/components/layout/Topbar.jsx`

```jsx
import { useState, useEffect, useRef } from 'react';
import { Bell, Search, Upload, User, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { format } from 'date-fns';

export default function Topbar({ title, onUpload, searchRef }) {
  const { alerts } = useData();
  const [time, setTime] = useState(new Date());
  const criticalCount = alerts.filter(a => a.type === 'critical').length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 h-16 bg-secondary/90 backdrop-blur border-b border-border">
      <h1 className="text-base font-semibold text-white">{title}</h1>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input ref={searchRef} type="text" placeholder="Search machines... (Ctrl+K)"
            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 w-64 focus:outline-none focus:border-blue" />
        </div>

        {/* Date/Time */}
        <div className="text-right hidden sm:block">
          <p className="text-xs text-slate-500">{format(time, 'dd MMM yyyy')}</p>
          <p className="text-xs font-mono text-slate-300">{format(time, 'hh:mm:ss aa')}</p>
        </div>

        {/* Upload */}
        <button onClick={onUpload} title="Upload new file (Ctrl+O)"
          className="flex items-center gap-2 px-3 py-2 bg-blue hover:bg-blue/80 text-white text-xs rounded-lg transition-colors no-print">
          <Upload size={13} />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* Alerts */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-border text-slate-400 hover:text-white hover:bg-border transition-colors">
          <Bell size={16} />
          {criticalCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {criticalCount}
            </span>
          )}
        </button>

        {/* User */}
        <div className="flex items-center gap-2 pl-3 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-blue flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-white">Admin</p>
            <p className="text-[10px] text-slate-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
```

---

## MODULE 14 — `src/components/layout/Layout.jsx`

```jsx
import { useState, useRef } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useShortcuts } from '../../hooks/useShortcuts';
import ShortcutPanel from '../shared/ShortcutPanel';
import { useData } from '../../context/DataContext';

const pageTitles = {
  '/': 'Dashboard', '/andon': 'Andon View', '/machines': 'Equipment',
  '/maintenance': 'Breakdown', '/pm-schedule': 'PM Schedule',
  '/reports': 'KPI Reports', '/alerts': 'Alerts',
  '/users': 'Users', '/settings': 'Settings',
};

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const searchRef = useRef(null);
  const fileInputRef = useRef(null);
  const { dispatch } = useData();
  const title = pageTitles[window.location.pathname] || 'Dashboard';

  const handleUpload = () => fileInputRef.current?.click();

  useShortcuts({
    onUpload: handleUpload,
    onSearch: () => searchRef.current?.focus(),
    onToggleSidebar: () => setCollapsed(c => !c),
    onShowHelp: () => setShowHelp(true),
  });

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar title={title} onUpload={handleUpload} searchRef={searchRef} />
        <main className="flex-1 overflow-y-auto p-6 bg-primary main-content fade-in">
          {children}
        </main>
      </div>

      {/* Hidden global file input */}
      <input ref={fileInputRef} type="file" accept=".xlsx" className="hidden"
        onChange={async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const { parseTPMExcel } = await import('../../utils/excelParser');
          const toast = (await import('react-hot-toast')).default;
          try {
            const data = await parseTPMExcel(file);
            dispatch({ type: 'SET_DATA', payload: data });
            toast.success(`✓ ${data.meta.totalMachines} machines loaded`);
          } catch (err) { toast.error(err.message); }
        }} />

      <ShortcutPanel open={showHelp} onClose={() => setShowHelp(false)} />

      {/* Shortcut hint */}
      <button onClick={() => setShowHelp(true)}
        className="fixed bottom-4 right-4 text-xs text-slate-500 bg-secondary border border-border rounded-lg px-3 py-1.5 no-print hover:text-white transition-colors">
        ? Shortcuts
      </button>
    </div>
  );
}
```

---

## MODULE 15 — `src/components/dashboard/KPICards.jsx`

```jsx
import { useData } from '../../context/DataContext';
import { AlertTriangle, Bell, CheckCircle, Settings2, Clock, BarChart2 } from 'lucide-react';

const Card = ({ label, value, sub, icon: Icon, color, pulse }) => (
  <div className={`bg-card border border-border rounded-xl p-4 flex items-start gap-4 ${pulse ? 'pulse-' + pulse : ''}`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-${color}-dim`}>
      <Icon size={22} className={`text-${color}`} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold text-${color} leading-none`}>{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  </div>
);

export default function KPICards() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;
  const { meta } = rawData;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      <Card label="Total Equipment" value={meta.totalMachines} sub="All Lines" icon={Settings2} color="blue" />
      <Card label="Breakdown"  value={meta.totalBreakdowns} sub="View Details" icon={AlertTriangle} color="red"    pulse={meta.totalBreakdowns > 0 ? 'red' : ''} />
      <Card label="Attention"  value={meta.totalAttention}  sub="Monitor"      icon={Bell}          color="yellow" />
      <Card label="Running"    value={meta.totalRunning}    sub="All Good"     icon={CheckCircle}   color="green" />
      <Card label="MTTR (Avg)" value={meta.mttrAvg}         sub="Minutes"      icon={Clock}         color="purple" />
      <Card label="MTBF (Avg)" value={meta.mtbfAvg}         sub="Hours"        icon={BarChart2}     color="blue" />
    </div>
  );
}
```

---

## MODULE 16 — `src/components/dashboard/AndonBoard.jsx`

```jsx
import { useData } from '../../context/DataContext';

const statusStyle = {
  Running:   'bg-green-dim border-green/30 text-green hover:border-green',
  Breakdown: 'bg-red-dim border-red/50 text-red hover:border-red pulse-red',
  Attention: 'bg-yellow-dim border-yellow/30 text-yellow hover:border-yellow pulse-yellow',
  Unknown:   'bg-border border-border/50 text-slate-400',
};

export default function AndonBoard({ onMachineClick }) {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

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
        {rawData.machines.map(m => (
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
```

---

## MODULE 17 — `src/components/dashboard/BreakdownChart.jsx`

```jsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useData } from '../../context/DataContext';

const COLORS = { Running: '#22c55e', Breakdown: '#ef4444', Attention: '#f59e0b' };

export default function BreakdownChart() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;
  const { meta } = rawData;

  const data = [
    { name: 'Running',   value: meta.totalRunning },
    { name: 'Breakdown', value: meta.totalBreakdowns },
    { name: 'Attention', value: meta.totalAttention },
  ].filter(d => d.value > 0);

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Breakdown Summary</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
            {data.map((entry) => <Cell key={entry.name} fill={COLORS[entry.name]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
          <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
```

---

## MODULE 18 — `src/components/dashboard/TrendChart.jsx`

```jsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useData } from '../../context/DataContext';
import { format } from 'date-fns';

const chartStyle = {
  contentStyle: { background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 },
};

export default function TrendChart({ type = 'MTTR' }) {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  const grouped = {};
  rawData.maintenance.forEach(m => {
    const dateVal = m['Service Date'] || m['Last Breakdown Date'];
    if (!dateVal || !m.MTTR) return;
    const key = format(new Date(dateVal), 'dd MMM');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(m.MTTR);
  });

  const data = Object.entries(grouped)
    .slice(-8)
    .map(([date, vals]) => ({ date, value: Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) }));

  const color = type === 'MTTR' ? '#8b5cf6' : '#3b82f6';
  const label = type === 'MTTR' ? 'MTTR (Minutes)' : 'MTBF (Hours)';

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">{label} Trend</h3>
      {data.length === 0 ? (
        <div className="h-[180px] flex items-center justify-center text-slate-500 text-sm">No trend data available</div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip {...chartStyle} />
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
```

---

## MODULE 19 — `src/components/dashboard/RecentBreakdowns.jsx`

```jsx
import { useData } from '../../context/DataContext';
import StatusBadge from '../shared/StatusBadge';
import { format } from 'date-fns';

export default function RecentBreakdowns() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  const breakdowns = rawData.maintenance
    .filter(m => m['Status'] === 'Breakdown')
    .slice(0, 6);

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
```

---

## MODULE 20 — `src/components/dashboard/AlertPanel.jsx`

```jsx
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
```

---

## MODULE 21 — `src/components/dashboard/PMSchedulePanel.jsx`

```jsx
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
```

---

## MODULE 22 — `src/components/machines/MachineDetailModal.jsx`

```jsx
import { useState } from 'react';
import Modal from '../shared/Modal';
import { useData } from '../../context/DataContext';
import StatusBadge from '../shared/StatusBadge';
import { format } from 'date-fns';

const tabs = ['Overview','Maintenance','Installed Items','Motor Details','Press / Servo','HMI & IO'];

const Field = ({ label, value }) => (
  <div>
    <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
    <p className="text-sm text-slate-200">{value || '—'}</p>
  </div>
);

export default function MachineDetailModal({ machineId, onClose }) {
  const { state: { rawData }, filteredMachines } = useData();
  const [tab, setTab] = useState(0);
  if (!machineId || !rawData) return null;

  const machine  = rawData.machines.find(m => m['Machine ID'] === machineId);
  const maint    = rawData.maintenance.filter(m => m['Machine ID'] === machineId);
  const items    = rawData.installedItems.filter(m => m['Machine ID'] === machineId);
  const motors   = rawData.motorDetails.filter(m => m['Machine ID'] === machineId);
  const press    = rawData.pressDetails.filter(m => m['Machine ID'] === machineId);
  const servo    = rawData.servoPress.filter(m => m['Machine ID'] === machineId);
  const hmi      = rawData.hmiDetails.filter(m => m['Machine ID'] === machineId);
  const io       = rawData.ioModules.filter(m => m['Machine ID'] === machineId);

  if (!machine) return null;

  const fmtDate = (d) => d ? format(new Date(d), 'dd MMM yyyy') : '—';

  return (
    <Modal open={!!machineId} onClose={onClose} title={`${machine['Machine Name'] || machineId} — Machine Detail`} size="xl">
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded-lg p-1 flex-wrap">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === i ? 'bg-blue text-white' : 'text-slate-400 hover:text-white'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          <Field label="Machine ID"      value={machine['Machine ID']} />
          <Field label="Machine Name"    value={machine['Machine Name']} />
          <Field label="Model"           value={machine['Model']} />
          <Field label="Inventory No"    value={machine['Inventory Number']} />
          <Field label="Vendor Name"     value={machine['Vendor Name']} />
          <Field label="Vendor Contact"  value={machine['Vendor Contact']} />
          <Field label="Specifications"  value={machine['Specifications']} />
          <div><p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Status</p>
            <StatusBadge status={machine['Status']} /></div>
        </div>
      )}

      {/* Maintenance */}
      {tab === 1 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-500 border-b border-border">
                {['Status','Last Breakdown','Issue','PM Freq','Next PM','Technician','Remarks'].map(h => (
                  <th key={h} className="pb-2 pr-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {maint.length === 0 ? (
                <tr><td colSpan={7} className="py-6 text-center text-slate-500">No maintenance records</td></tr>
              ) : maint.map((m, i) => (
                <tr key={i} className="hover:bg-secondary/50">
                  <td className="py-2 pr-3"><StatusBadge status={m['Status']} size="sm" /></td>
                  <td className="py-2 pr-3 text-slate-300">{fmtDate(m['Last Breakdown Date'])}</td>
                  <td className="py-2 pr-3 text-slate-300 max-w-[150px] truncate">{m['Issue Details'] || '—'}</td>
                  <td className="py-2 pr-3 text-slate-400">{m['PM Frequency'] || '—'}</td>
                  <td className="py-2 pr-3 text-slate-400">{fmtDate(m['Next PM Date'])}</td>
                  <td className="py-2 pr-3 text-slate-400">{m['Technician'] || '—'}</td>
                  <td className="py-2 pr-3 text-slate-500">{m['Remarks'] || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Installed Items */}
      {tab === 2 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-500 border-b border-border">
                {['Item Name','Part Number','Quantity','Location','Remarks'].map(h => (
                  <th key={h} className="pb-2 pr-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.length === 0
                ? <tr><td colSpan={5} className="py-6 text-center text-slate-500">No installed items</td></tr>
                : items.map((it, i) => (
                  <tr key={i} className="hover:bg-secondary/50">
                    <td className="py-2 pr-3 text-slate-200">{it['Item Name'] || '—'}</td>
                    <td className="py-2 pr-3 font-mono text-blue">{it['Part Number'] || '—'}</td>
                    <td className="py-2 pr-3 text-slate-300">{it['Quantity'] || '—'}</td>
                    <td className="py-2 pr-3 text-slate-400">{it['Location'] || '—'}</td>
                    <td className="py-2 pr-3 text-slate-500">{it['Remarks'] || '—'}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {/* Motor Details */}
      {tab === 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {motors.length === 0
            ? <p className="text-slate-500 text-sm">No motor details</p>
            : motors.map((mo, i) => (
              <div key={i} className="bg-secondary rounded-lg p-4 grid grid-cols-2 gap-3">
                <Field label="Motor Name"           value={mo['Motor Name']} />
                <Field label="kW"                   value={mo['kW']} />
                <Field label="Model"                value={mo['Model']} />
                <Field label="Ohms Value"           value={mo['Ohms Value']} />
                <Field label="Insulation Resistance" value={mo['Insulation Resistance']} />
              </div>
            ))
          }
        </div>
      )}

      {/* Press / Servo */}
      {tab === 4 && (
        <div className="space-y-4">
          {press.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Press Details</p>
              <div className="grid grid-cols-2 gap-3">
                {press.map((p, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 grid grid-cols-2 gap-3">
                    <Field label="Press Name"     value={p['Press Name']} />
                    <Field label="Load Capacity"  value={p['Load Capacity']} />
                    <Field label="Stroke Length"  value={p['Stroke Length']} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {servo.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Servo Press</p>
              <div className="grid grid-cols-2 gap-3">
                {servo.map((s, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 grid grid-cols-2 gap-3">
                    <Field label="Servo Name" value={s['Servo Name']} />
                    <Field label="Model"      value={s['Model']} />
                    <Field label="Capacity"   value={s['Capacity']} />
                    <Field label="Remarks"    value={s['Remarks']} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {press.length === 0 && servo.length === 0 && <p className="text-slate-500 text-sm">No press/servo data</p>}
        </div>
      )}

      {/* HMI & IO */}
      {tab === 5 && (
        <div className="space-y-4">
          {hmi.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">HMI Details</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {hmi.map((h, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 grid grid-cols-2 gap-3">
                    <Field label="HMI Name"         value={h['HMI Name']} />
                    <Field label="IP Address"        value={h['IP Address']} />
                    <Field label="Brand"             value={h['Brand']} />
                    <Field label="Firmware Version"  value={h['Firmware Version']} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {io.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">IO Modules</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {io.map((m, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-4 grid grid-cols-2 gap-3">
                    <Field label="Module Name" value={m['Module Name']} />
                    <Field label="IP Address"  value={m['IP Address']} />
                    <Field label="Location ID" value={m['Location ID']} />
                    <Field label="Remarks"     value={m['Remarks']} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {hmi.length === 0 && io.length === 0 && <p className="text-slate-500 text-sm">No HMI/IO data</p>}
        </div>
      )}
    </Modal>
  );
}
```

---

## MODULE 23 — `src/pages/Dashboard.jsx`

```jsx
import { useState } from 'react';
import { useData } from '../context/DataContext';
import KPICards from '../components/dashboard/KPICards';
import AndonBoard from '../components/dashboard/AndonBoard';
import BreakdownChart from '../components/dashboard/BreakdownChart';
import TrendChart from '../components/dashboard/TrendChart';
import RecentBreakdowns from '../components/dashboard/RecentBreakdowns';
import AlertPanel from '../components/dashboard/AlertPanel';
import PMSchedulePanel from '../components/dashboard/PMSchedulePanel';
import MachineDetailModal from '../components/machines/MachineDetailModal';

export default function Dashboard() {
  const { state: { isLoaded, rawData } } = useData();
  const [selectedMachine, setSelectedMachine] = useState(null);

  if (!isLoaded || !rawData) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p className="text-sm">Upload an Excel file to view dashboard</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-white">Off Highway Assembly — TPM Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">File: {rawData.meta.fileName} • Loaded: {rawData.meta.uploadedAt.toLocaleTimeString()}</p>
        </div>
      </div>

      <KPICards />
      <AndonBoard onMachineClick={setSelectedMachine} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <BreakdownChart />
        <TrendChart type="MTTR" />
        <TrendChart type="MTBF" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2"><RecentBreakdowns /></div>
        <div className="space-y-4">
          <AlertPanel />
          <PMSchedulePanel />
        </div>
      </div>

      <MachineDetailModal machineId={selectedMachine} onClose={() => setSelectedMachine(null)} />
    </div>
  );
}
```

---

## MODULE 24 — `src/pages/Machines.jsx`

```jsx
import { useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import StatusBadge from '../components/shared/StatusBadge';
import MachineDetailModal from '../components/machines/MachineDetailModal';
import { Search, ChevronUp, ChevronDown } from 'lucide-react';

const STATUSES = ['all','Running','Breakdown','Attention'];

export default function Machines() {
  const { state: { rawData }, dispatch } = useData();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sortKey, setSortKey] = useState('Machine ID');
  const [sortDir, setSortDir] = useState('asc');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;
  const searchRef = useRef(null);

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file to view equipment</div>;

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
          <input ref={searchRef} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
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
```

---

## MODULE 25 — `src/pages/Maintenance.jsx`

```jsx
import { useState } from 'react';
import { useData } from '../context/DataContext';
import StatusBadge from '../components/shared/StatusBadge';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import { getDaysUntil } from '../utils/calculations';

const FILTERS = ['All','Breakdown','Attention','Running','PM Due'];

export default function Maintenance() {
  const { state: { rawData } } = useData();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file</div>;

  const today = new Date();
  const rows = rawData.maintenance.filter(m => {
    if (filter === 'PM Due') {
      const d = getDaysUntil(m['Next PM Date']);
      return d !== null && d <= 7;
    }
    if (filter !== 'All' && m['Status'] !== filter) return false;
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
```

---

## MODULE 26 — `src/pages/Alerts.jsx`

```jsx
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
```

---

## MODULE 27 — `src/pages/KPIReports.jsx`

```jsx
import { useData } from '../context/DataContext';
import KPICards from '../components/dashboard/KPICards';
import BreakdownChart from '../components/dashboard/BreakdownChart';
import TrendChart from '../components/dashboard/TrendChart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { exportToPDF, exportToExcel } from '../utils/exportHelper';

export default function KPIReports() {
  const { state: { rawData } } = useData();

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file to view reports</div>;

  const breakdownByMachine = Object.entries(
    rawData.maintenance
      .filter(m => m['Status'] === 'Breakdown')
      .reduce((acc, m) => { acc[m['Machine ID']] = (acc[m['Machine ID']] || 0) + 1; return acc; }, {})
  ).map(([id, count]) => ({ id, count })).sort((a,b) => b.count - a.count).slice(0, 10);

  const chartStyle = { contentStyle: { background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 } };

  return (
    <div className="fade-in" id="kpi-report">
      <div className="flex items-center justify-between mb-6 no-print">
        <h2 className="text-lg font-semibold text-white">KPI Reports</h2>
        <div className="flex gap-2">
          <button onClick={() => exportToPDF('TPM_KPI_Report')}
            className="px-4 py-2 bg-blue hover:bg-blue/80 text-white text-xs rounded-lg transition-colors">
            Export PDF (Ctrl+E)
          </button>
          <button onClick={() => exportToExcel([
              { name: 'Machines',    data: rawData.machines },
              { name: 'Maintenance', data: rawData.maintenance },
              { name: 'Motors',      data: rawData.motorDetails },
            ], 'TPM_Export.xlsx')}
            className="px-4 py-2 bg-secondary border border-border hover:bg-border text-white text-xs rounded-lg transition-colors">
            Export Excel (Ctrl+Shift+E)
          </button>
        </div>
      </div>

      <KPICards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <BreakdownChart />
        <TrendChart type="MTTR" />
        <TrendChart type="MTBF" />
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Breakdown Count by Machine (Top 10)</h3>
        {breakdownByMachine.length === 0
          ? <p className="text-slate-500 text-sm text-center py-8">No breakdown data</p>
          : <ResponsiveContainer width="100%" height={280}>
              <BarChart data={breakdownByMachine}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                <XAxis dataKey="id" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip {...chartStyle} />
                <Bar dataKey="count" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
        }
      </div>
    </div>
  );
}
```

---

## MODULE 28 — `src/pages/Settings.jsx`

```jsx
import { useState } from 'react';

const STORAGE_KEY = 'tpm_settings';
const defaults = { plantName: 'Off Highway Assembly Line', companyName: 'Allison Transmission', pmAlertDays: 7, dateFormat: 'dd MMM yyyy', rowsPerPage: 20 };

export default function Settings() {
  const [settings, setSettings] = useState(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
    catch { return defaults; }
  });
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Field = ({ label, children }) => (
    <div>
      <label className="block text-xs text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  );

  const inputCls = "w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue";

  return (
    <div className="fade-in max-w-xl space-y-6">
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-white">Plant Configuration</h3>
        <Field label="Plant Name">
          <input value={settings.plantName} onChange={e => setSettings(s => ({...s, plantName: e.target.value}))} className={inputCls} />
        </Field>
        <Field label="Company Name">
          <input value={settings.companyName} onChange={e => setSettings(s => ({...s, companyName: e.target.value}))} className={inputCls} />
        </Field>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-white">Alert Thresholds</h3>
        <Field label={`PM Due Alert (days ahead): ${settings.pmAlertDays}`}>
          <input type="range" min={1} max={30} value={settings.pmAlertDays}
            onChange={e => setSettings(s => ({...s, pmAlertDays: +e.target.value}))}
            className="w-full" />
        </Field>
        <Field label="Rows Per Page">
          <select value={settings.rowsPerPage} onChange={e => setSettings(s => ({...s, rowsPerPage: +e.target.value}))} className={inputCls}>
            {[10,20,50,100].map(n => <option key={n} value={n}>{n} rows</option>)}
          </select>
        </Field>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4">About</h3>
        <div className="space-y-2 text-sm text-slate-400">
          <p>Version: <span className="text-white">1.0.0</span></p>
          <p>System: <span className="text-white">TPM — Off Highway Assembly</span></p>
          <p>Shortcut help: Press <kbd className="bg-secondary border border-border rounded px-1.5 py-0.5 text-xs font-mono">?</kbd> anywhere</p>
        </div>
      </div>

      <button onClick={save} className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${saved ? 'bg-green text-white' : 'bg-blue hover:bg-blue/80 text-white'}`}>
        {saved ? '✓ Saved!' : 'Save Settings'}
      </button>
    </div>
  );
}
```

---

## MODULE 29 — `src/pages/AndonView.jsx`

```jsx
import { useData } from '../context/DataContext';
import { useState } from 'react';
import MachineDetailModal from '../components/machines/MachineDetailModal';

const statusStyle = {
  Running:   'bg-green text-white',
  Breakdown: 'bg-red text-white pulse-red',
  Attention: 'bg-yellow text-white pulse-yellow',
  Unknown:   'bg-border text-slate-400',
};

export default function AndonView() {
  const { state: { rawData } } = useData();
  const [selected, setSelected] = useState(null);

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file</div>;

  return (
    <div className="fade-in">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {rawData.machines.map(m => (
          <button key={m['Machine ID']} onClick={() => setSelected(m['Machine ID'])}
            className={`rounded-xl p-5 text-center font-bold transition-transform hover:scale-105 active:scale-95 ${statusStyle[m['Status']] || statusStyle['Unknown']}`}>
            <p className="text-xl">{m['Machine ID']}</p>
            <p className="text-sm font-normal mt-1 opacity-80">{m['Machine Name'] || m['Status']}</p>
            <p className="text-xs mt-1 opacity-70">{m['Status']}</p>
          </button>
        ))}
      </div>
      <MachineDetailModal machineId={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
```

---

## MODULE 30 — `src/App.jsx`

```jsx
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useData } from './context/DataContext';
import Layout from './components/layout/Layout';
import FileUploadZone from './components/upload/FileUploadZone';
import Dashboard from './pages/Dashboard';
import Machines from './pages/Machines';
import Maintenance from './pages/Maintenance';
import Alerts from './pages/Alerts';
import KPIReports from './pages/KPIReports';
import Settings from './pages/Settings';
import AndonView from './pages/AndonView';

export default function App() {
  const { state: { isLoaded } } = useData();

  if (!isLoaded) return (
    <>
      <FileUploadZone />
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e2235', color: '#f1f5f9', border: '1px solid #2a2d3e', fontSize: '13px' } }} />
    </>
  );

  return (
    <>
      <Layout>
        <Routes>
          <Route path="/"             element={<Dashboard />} />
          <Route path="/andon"        element={<AndonView />} />
          <Route path="/machines"     element={<Machines />} />
          <Route path="/maintenance"  element={<Maintenance />} />
          <Route path="/pm-schedule"  element={<Maintenance />} />
          <Route path="/reports"      element={<KPIReports />} />
          <Route path="/alerts"       element={<Alerts />} />
          <Route path="/settings"     element={<Settings />} />
        </Routes>
      </Layout>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e2235', color: '#f1f5f9', border: '1px solid #2a2d3e', fontSize: '13px' } }} />
    </>
  );
}
```

---

## MODULE 31 — `src/main.jsx`

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <DataProvider>
        <App />
      </DataProvider>
    </BrowserRouter>
  </StrictMode>
);
```

---

## MODULE 32 — `index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TPM Dashboard — Allison Transmission</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

## FILE CREATION ORDER (Cursor — module by module)

```
1.  tailwind.config.js
2.  src/index.css
3.  src/utils/excelParser.js
4.  src/utils/exportHelper.js
5.  src/utils/calculations.js
6.  src/context/DataContext.jsx
7.  src/hooks/useShortcuts.js
8.  src/components/shared/StatusBadge.jsx
9.  src/components/shared/Modal.jsx
10. src/components/shared/ShortcutPanel.jsx
11. src/components/upload/FileUploadZone.jsx
12. src/components/layout/Sidebar.jsx
13. src/components/layout/Topbar.jsx
14. src/components/layout/Layout.jsx
15. src/components/dashboard/KPICards.jsx
16. src/components/dashboard/AndonBoard.jsx
17. src/components/dashboard/BreakdownChart.jsx
18. src/components/dashboard/TrendChart.jsx
19. src/components/dashboard/RecentBreakdowns.jsx
20. src/components/dashboard/AlertPanel.jsx
21. src/components/dashboard/PMSchedulePanel.jsx
22. src/components/machines/MachineDetailModal.jsx
23. src/pages/Dashboard.jsx
24. src/pages/Machines.jsx
25. src/pages/Maintenance.jsx
26. src/pages/Alerts.jsx
27. src/pages/KPIReports.jsx
28. src/pages/Settings.jsx
29. src/pages/AndonView.jsx
30. src/App.jsx
31. src/main.jsx
32. index.html
```

---

## HOW TO USE THIS FILE IN CURSOR

1. Open Cursor → New Project → paste Module 1 code first
2. Tell Cursor: **"Create this file: [filename] with exactly this code"**
3. Paste the code block for that module
4. Move to next module
5. After all 32 modules → run `npm install` → `npm run dev`

> No prompts. No instructions. Pure code. Just copy-paste module by module.

---

*TPM Dashboard v1.0 | Subix Build | Allison Transmission Client*
