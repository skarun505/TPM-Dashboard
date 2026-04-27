import { useState, useEffect } from 'react';
import { Bell, Search, Upload, User, Sun, Moon, Monitor } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function Topbar({ title, onUpload, searchRef }) {
  const { state, dispatch, alerts, filteredMachines, filteredSpares } = useData();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const criticalCount = alerts.filter(a => a.type === 'critical').length;

  // Dynamic search mode based on uploaded data type
  const hasSpares   = (state.rawData?.spares?.length   || 0) > 0;
  const hasMachines = (state.rawData?.machines?.length || 0) > 0;
  const searchMode  = hasMachines ? 'machines' : hasSpares ? 'spares' : 'machines';
  const searchCount = searchMode === 'spares' ? filteredSpares?.length : filteredMachines?.length;
  const searchQ     = state.filters.search || '';
  const placeholder = searchMode === 'spares'
    ? `Search ${state.rawData?.spares?.length || 0} spare parts... (Ctrl+K)`
    : 'Search machines... (Ctrl+K)';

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
          <input ref={searchRef} type="text" placeholder={placeholder}
            value={searchQ}
            onChange={(e) => dispatch({ type: 'SET_FILTER', payload: { search: e.target.value } })}
            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 w-64 focus:outline-none focus:border-blue" />
          {searchQ && searchCount !== undefined && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 bg-secondary px-1.5 py-0.5 rounded">
              {searchCount}
            </span>
          )}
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

        {/* Alerts Bell */}
        <button onClick={() => navigate('/alerts')}
          title="View alerts"
          className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-border text-slate-400 hover:text-white hover:bg-border transition-colors">
          <Bell size={16} />
          {criticalCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {criticalCount}
            </span>
          )}
        </button>

        {/* Theme Switcher */}
        <button 
          onClick={() => {
            if (theme === 'system') setTheme('light');
            else if (theme === 'light') setTheme('dark');
            else setTheme('system');
          }}
          title={`Theme: ${theme}`}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-slate-400 hover:text-white hover:bg-border transition-colors"
        >
          {theme === 'light' ? <Sun size={16} /> : theme === 'dark' ? <Moon size={16} /> : <Monitor size={16} />}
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
