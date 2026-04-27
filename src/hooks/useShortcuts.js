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

      if (alt && key === '1') { e.preventDefault(); navigate('/'); }
      if (alt && key === '2') { e.preventDefault(); navigate('/andon'); }
      if (alt && key === '3') { e.preventDefault(); navigate('/machines'); }
      if (alt && key === '4') { e.preventDefault(); navigate('/maintenance'); }
      if (alt && key === '5') { e.preventDefault(); navigate('/pm-schedule'); }
      if (alt && key === '6') { e.preventDefault(); navigate('/reports'); }
      if (alt && key === '7') { e.preventDefault(); navigate('/alerts'); }
      if (alt && key === '8') { e.preventDefault(); navigate('/users'); }    // ← fixed: was /settings
      if (alt && key === '9') { e.preventDefault(); navigate('/spares'); }
      if (alt && key === '0') { e.preventDefault(); navigate('/settings'); }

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
    { keys: 'Alt+8', desc: 'Users' },
    { keys: 'Alt+9', desc: 'Search Spares' },
    { keys: 'Alt+0', desc: 'Settings' },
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
