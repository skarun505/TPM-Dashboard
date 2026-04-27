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
          <p className="text-xs text-slate-500 mt-0.5">
            {rawData.meta?.fileName || 'Uploaded File'} • Loaded:{' '}
            {rawData.meta?.uploadedAt ? new Date(rawData.meta.uploadedAt).toLocaleTimeString() : 'just now'}
            {rawData.warnings?.length > 0 && (
              <span className="ml-2 text-yellow">⚠ {rawData.warnings.length} sheet(s) skipped</span>
            )}
          </p>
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
