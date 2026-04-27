import { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useShortcuts } from '../../hooks/useShortcuts';
import ShortcutPanel from '../shared/ShortcutPanel';
import { useData } from '../../context/DataContext';

const pageTitles = {
  '/': 'Dashboard', '/andon': 'Andon View', '/machines': 'Equipment',
  '/maintenance': 'Breakdown', '/pm-schedule': 'PM Schedule',
  '/reports': 'KPI Reports', '/alerts': 'Alerts',
  '/users': 'Users', '/settings': 'Settings', '/spares': 'Search Spares',
};

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const searchRef = useRef(null);
  const fileInputRef = useRef(null);
  const { dispatch } = useData();
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Dashboard';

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
          e.target.value = '';   // reset so same file can be re-uploaded
          const { parseExcel } = await import('../../utils/excelParser');
          const toast = (await import('react-hot-toast')).default;
          try {
            const buffer = await file.arrayBuffer();
            const data = await parseExcel(new Uint8Array(buffer));
            if (!data.meta) data.meta = { totalMachines: data.spares?.length || 0 };
            if (!data.machines) data.machines = [];
            if (!data.maintenance) data.maintenance = [];
            dispatch({ type: 'SET_DATA', payload: data });
            toast.success(`✓ ${data.spares?.length || data.meta?.totalMachines || 0} items loaded`);
          } catch (err) { toast.error(err.message); }
        }} />



      <ShortcutPanel open={showHelp} onClose={() => setShowHelp(false)} />

      <button onClick={() => setShowHelp(true)}
        className="fixed bottom-4 right-4 text-xs text-slate-500 bg-secondary border border-border rounded-lg px-3 py-1.5 no-print hover:text-white transition-colors">
        ? Shortcuts
      </button>
    </div>
  );
}
