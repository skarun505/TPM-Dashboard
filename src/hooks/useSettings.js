// src/hooks/useSettings.js
// Read saved Settings from localStorage (written by Settings.jsx)
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'tpm_settings';

export const SETTINGS_DEFAULTS = {
  plantName:    'Off Highway Assembly Line',
  companyName:  'Allison Transmission',
  pmAlertDays:  7,
  rowsPerPage:  20,
  dateFormat:   'dd MMM yyyy',
};

export function getSettings() {
  try {
    return { ...SETTINGS_DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return { ...SETTINGS_DEFAULTS };
  }
}



export function useSettings() {
  const [settings, setSettings] = useState(getSettings);

  // Re-read when storage changes (e.g. Settings.jsx saves from same or other tab)
  useEffect(() => {
    const handler = () => setSettings(getSettings());
    window.addEventListener('storage', handler);
    window.addEventListener('tpm-settings-changed', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('tpm-settings-changed', handler);
    };
  }, []);

  return settings;
}
