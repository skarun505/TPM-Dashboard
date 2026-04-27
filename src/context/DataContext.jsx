import { createContext, useContext, useReducer, useMemo } from 'react';
import { generateAlerts } from '../utils/calculations';
import { getSettings } from '../hooks/useSettings';

const DataContext = createContext(null);

const init = {
  rawData: null,
  isLoaded: false,
  filters: { status: 'all', search: '', dateFrom: null, dateTo: null },
  selectedMachineId: null,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, rawData: action.payload, isLoaded: true, selectedMachineId: null };
    case 'CLEAR_DATA':
      return { ...init };
    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SELECT_MACHINE':
      return { ...state, selectedMachineId: action.payload };
    default:
      return state;
  }
};

export const DataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, init);

  const derived = useMemo(() => {
    if (!state.rawData) return { filteredMachines: [], filteredSpares: [], machineById: new Map(), alerts: [], pmDueList: [] };
    const { machines = [], maintenance = [], spares = [] } = state.rawData;
    const { status, search } = state.filters;
    const q = (search || '').toLowerCase().trim();

    // Filter machines
    const filteredMachines = machines.filter(m => {
      const matchStatus = status === 'all' || m['Status'] === status;
      const matchSearch = !q ||
        (m['Machine ID'] || '').toLowerCase().includes(q) ||
        (m['Machine Name'] || '').toLowerCase().includes(q) ||
        (m['Model'] || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });

    // Filter spares (for OHW workbook global search)
    const filteredSpares = !q ? spares : spares.filter(s =>
      [s.description, s.make, s.specification, s.remarks, s._section]
        .some(f => (f || '').toLowerCase().includes(q))
    );

    const machineById = new Map(machines.map(m => [m['Machine ID'], m]));
    const alerts = generateAlerts(machines, maintenance);

    const { pmAlertDays = 7 } = getSettings();
    const today = new Date();
    const pmDueList = maintenance
      .filter(m => m['Next PM Date'] && (new Date(m['Next PM Date']) - today) / 86400000 <= pmAlertDays)
      .sort((a, b) => new Date(a['Next PM Date']) - new Date(b['Next PM Date']));

    return { filteredMachines, filteredSpares, machineById, alerts, pmDueList };
  }, [state.rawData, state.filters]);

  return (
    <DataContext.Provider value={{ state, dispatch, ...derived }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
};
