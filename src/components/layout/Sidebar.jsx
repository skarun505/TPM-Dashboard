import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Monitor, Settings2, AlertTriangle, CalendarClock,
  BarChart3, Bell, Users, Settings, LogOut, ChevronLeft, ChevronRight,
  Factory, Package
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useSettings } from '../../hooks/useSettings';

const navItems = [
  { to: '/',             icon: LayoutDashboard, label: 'Dashboard',   shortcut: 'Alt+1' },
  { to: '/andon',        icon: Monitor,          label: 'Andon View',  shortcut: 'Alt+2' },
  { to: '/machines',     icon: Settings2,        label: 'Equipment',   shortcut: 'Alt+3' },
  { to: '/maintenance',  icon: AlertTriangle,    label: 'Breakdown',   shortcut: 'Alt+4' },
  { to: '/pm-schedule',  icon: CalendarClock,    label: 'PM Schedule', shortcut: 'Alt+5' },
  { to: '/reports',      icon: BarChart3,        label: 'KPI Reports', shortcut: 'Alt+6' },
  { to: '/alerts',       icon: Bell,             label: 'Alerts',      shortcut: 'Alt+7', badge: true },
  { to: '/users',        icon: Users,            label: 'Users',       shortcut: 'Alt+8' },
  { to: '/spares',       icon: Package,          label: 'Search Spares', shortcut: 'Alt+9' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { alerts, dispatch } = useData();
  const navigate = useNavigate();
  const { plantName, companyName } = useSettings();
  const alertCount = alerts.filter(a => a.type === 'critical').length;

  const handleLogout = () => {
    if (window.confirm('Clear all data and return to upload screen?')) {
      dispatch({ type: 'CLEAR_DATA' });
      navigate('/');
    }
  };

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

        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm text-slate-400 hover:text-red hover:bg-border w-full transition-colors">
          <LogOut size={18} />
          {!collapsed && <span>Clear &amp; Reset</span>}
        </button>
      </nav>

      {/* Plant Info */}
      {!collapsed && (
        <div className="border-t border-border p-4">
          <p className="text-xs text-slate-500 sidebar-footer-text">PLANT</p>
          <p className="text-xs text-white font-medium mt-1 sidebar-footer-text">{plantName}</p>
          <p className="text-xs text-slate-500 sidebar-footer-text">{companyName}</p>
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
