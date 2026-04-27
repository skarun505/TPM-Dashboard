import { differenceInDays } from 'date-fns';

export const getDaysUntil = (date) => {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
};

export const getPMStatus = (nextPMDate) => {
  const days = getDaysUntil(nextPMDate);
  if (days === null) return 'unknown';
  if (days < 0)  return 'overdue';
  if (days <= 3) return 'critical';
  if (days <= 7) return 'due-soon';
  return 'ok';
};

export const generateAlerts = (machines = [], maintenance = []) => {
  const alerts = [];
  machines.forEach(m => {
    if (m['Status'] === 'Breakdown') {
      alerts.push({ id: `bd-${m['Machine ID']}`, type: 'critical', machineId: m['Machine ID'], machineName: m['Machine Name'] || m['Machine ID'], message: 'Machine in Breakdown state', time: new Date() });
    }
    if (m['Status'] === 'Attention') {
      alerts.push({ id: `at-${m['Machine ID']}`, type: 'warning', machineId: m['Machine ID'], machineName: m['Machine Name'] || m['Machine ID'], message: 'Needs attention', time: new Date() });
    }
  });
  maintenance.forEach(m => {
    const st = getPMStatus(m['Next PM Date']);
    if (st === 'overdue') alerts.push({ id: `pm-ov-${m['Machine ID']}`, type: 'critical', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM overdue!', time: new Date() });
    else if (st === 'critical') alerts.push({ id: `pm-cr-${m['Machine ID']}`, type: 'warning', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM due within 3 days', time: new Date() });
    else if (st === 'due-soon') alerts.push({ id: `pm-ds-${m['Machine ID']}`, type: 'info', machineId: m['Machine ID'], machineName: m['Machine ID'], message: 'PM due within 7 days', time: new Date() });
  });
  return alerts;
};
