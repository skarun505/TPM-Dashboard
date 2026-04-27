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
  const { state: { rawData } } = useData();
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
