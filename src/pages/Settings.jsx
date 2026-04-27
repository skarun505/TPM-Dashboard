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
    // Dispatch so useSettings hook updates in the same tab immediately
    window.dispatchEvent(new CustomEvent('tpm-settings-changed'));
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
