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

  const machines = rawData.machines || [];

  if (machines.length === 0) {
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

  return (
    <div className="fade-in">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {machines.map(m => (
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
