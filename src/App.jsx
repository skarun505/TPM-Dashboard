import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useData } from './context/DataContext';
import Layout from './components/layout/Layout';
import FileUploadZone from './components/upload/FileUploadZone';
import Dashboard from './pages/Dashboard';
import Machines from './pages/Machines';
import Maintenance from './pages/Maintenance';
import Alerts from './pages/Alerts';
import KPIReports from './pages/KPIReports';
import Settings from './pages/Settings';
import AndonView from './pages/AndonView';
import SpareSearch from './pages/SpareSearch';
import Users from './pages/Users';

const TOAST_OPTS = { style: { background: '#1e2235', color: '#f1f5f9', border: '1px solid #2a2d3e', fontSize: '13px' } };

export default function App() {
  const { state: { isLoaded } } = useData();
  const location = useLocation();

  // SpareSearch uses static embedded data — always accessible
  if (!isLoaded && location.pathname !== '/spares') return (
    <>
      <FileUploadZone />
      <Toaster position="top-right" toastOptions={TOAST_OPTS} />
    </>
  );

  return (
    <>
      <Layout>
        <Routes>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/andon"       element={<AndonView />} />
          <Route path="/machines"    element={<Machines />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/pm-schedule" element={<Maintenance />} />
          <Route path="/reports"     element={<KPIReports />} />
          <Route path="/alerts"      element={<Alerts />} />
          <Route path="/spares"      element={<SpareSearch />} />
          <Route path="/users"       element={<Users />} />
          <Route path="/settings"    element={<Settings />} />
          <Route path="*"            element={<NotFound />} />
        </Routes>
      </Layout>
      <Toaster position="top-right" toastOptions={TOAST_OPTS} />
    </>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <p className="text-4xl font-bold text-slate-600">404</p>
      <p className="text-slate-400 text-sm">Page not found</p>
      <Link to="/" className="text-blue text-sm hover:underline">Go to Dashboard</Link>
    </div>
  );
}

