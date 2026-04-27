import { useData } from '../../context/DataContext';
import { AlertTriangle, Bell, CheckCircle, Settings2, Clock, BarChart2, Package, Star } from 'lucide-react';

const Card = ({ label, value, sub, icon: Icon, color, pulse }) => (
  <div className={`bg-card border border-border rounded-xl p-4 flex items-start gap-4 ${pulse ? 'pulse-' + pulse : ''}`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-${color}-dim`}>
      <Icon size={22} className={`text-${color}`} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold text-${color} leading-none`}>{value ?? '—'}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  </div>
);

export default function KPICards() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  // Support both new (spares/kpis) and legacy (machines/meta) data shapes
  const kpis = rawData.kpis;
  const meta = rawData.meta || {};

  if (kpis) {
    // New spare-parts workbook
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <Card label="Total Spares"     value={kpis.totalSpares}        sub="Unique parts"        icon={Package}       color="blue" />
        <Card label="Critical Spares"  value={kpis.criticalSpares}     sub="Needs stocking"      icon={AlertTriangle} color="red"    pulse={kpis.criticalSpares > 0 ? 'red' : ''} />
        <Card label="Non-Critical"     value={kpis.nonCriticalSpares}  sub="Standard parts"      icon={Bell}          color="yellow" />
        <Card label="Critical Rate"    value={`${kpis.criticalRate}%`} sub="Of total spares"     icon={Star}          color="purple" />
        <Card label="Installed Qty"    value={kpis.totalInstalledQty}  sub="Units on line"       icon={Settings2}     color="green" />
        <Card label="Unique Makes"     value={kpis.uniqueMakes}        sub="Manufacturers"       icon={BarChart2}     color="blue" />
      </div>
    );
  }

  // Legacy machine-status workbook
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      <Card label="Total Equipment" value={meta.totalMachines}   sub="All Lines"   icon={Settings2}     color="blue" />
      <Card label="Breakdown"       value={meta.totalBreakdowns} sub="View Details" icon={AlertTriangle} color="red"    pulse={meta.totalBreakdowns > 0 ? 'red' : ''} />
      <Card label="Attention"       value={meta.totalAttention}  sub="Monitor"      icon={Bell}          color="yellow" />
      <Card label="Running"         value={meta.totalRunning}    sub="All Good"     icon={CheckCircle}   color="green" />
      <Card label="MTTR (Avg)"      value={meta.mttrAvg}         sub="Minutes"      icon={Clock}         color="purple" />
      <Card label="MTBF (Avg)"      value={meta.mtbfAvg}         sub="Hours"        icon={BarChart2}     color="blue" />
    </div>
  );
}
