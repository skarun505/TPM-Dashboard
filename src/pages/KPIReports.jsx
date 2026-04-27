import { useData } from '../context/DataContext';
import KPICards from '../components/dashboard/KPICards';
import BreakdownChart from '../components/dashboard/BreakdownChart';
import TrendChart from '../components/dashboard/TrendChart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { exportToPDF, exportToExcel } from '../utils/exportHelper';

export default function KPIReports() {
  const { state: { rawData } } = useData();

  if (!rawData) return <div className="text-slate-500 text-sm text-center py-20">Upload Excel file to view reports</div>;

  const { maintenance = [], machines = [], motorDetails = [], spares = [], kpis } = rawData;

  const breakdownByMachine = Object.entries(
    maintenance
      .filter(m => m['Status'] === 'Breakdown')
      .reduce((acc, m) => { acc[m['Machine ID']] = (acc[m['Machine ID']] || 0) + 1; return acc; }, {})
  ).map(([id, count]) => ({ id, count })).sort((a,b) => b.count - a.count).slice(0, 10);

  // For OHW spare-parts workbook: show top-10 critical spares instead
  const criticalBySection = kpis?.categoryBreakdown?.slice(0, 10) || [];

  const chartStyle = { contentStyle: { background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 } };

  return (
    <div className="fade-in" id="kpi-report">
      <div className="flex items-center justify-between mb-6 no-print">
        <h2 className="text-lg font-semibold text-white">KPI Reports</h2>
        <div className="flex gap-2">
          <button onClick={() => exportToPDF('TPM_KPI_Report')}
            className="px-4 py-2 bg-blue hover:bg-blue/80 text-white text-xs rounded-lg transition-colors">
            Export PDF (Ctrl+E)
          </button>
          <button onClick={() => exportToExcel([
              { name: 'Machines',    data: machines },
              { name: 'Maintenance', data: maintenance },
              { name: 'Motors',      data: motorDetails },
              { name: 'Spares',      data: spares },
            ], 'TPM_Export.xlsx')}
            className="px-4 py-2 bg-secondary border border-border hover:bg-border text-white text-xs rounded-lg transition-colors">
            Export Excel (Ctrl+Shift+E)
          </button>
        </div>
      </div>

      <KPICards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <BreakdownChart />
        <TrendChart type="MTTR" />
        <TrendChart type="MTBF" />
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">
          {kpis ? 'Critical Spares by Machine (from Summary sheet)' : 'Breakdown Count by Machine (Top 10)'}
        </h3>
        {kpis ? (
          criticalBySection.length === 0
            ? <p className="text-slate-500 text-sm text-center py-8">No summary sheet data</p>
            : <ResponsiveContainer width="100%" height={280}>
                <BarChart data={criticalBySection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                  <XAxis dataKey="machine" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip {...chartStyle} />
                  <Bar dataKey="critical" fill="#ef4444" radius={[4,4,0,0]} name="Critical" />
                  <Bar dataKey="nonCritical" fill="#f59e0b" radius={[4,4,0,0]} name="Non-Critical" />
                </BarChart>
              </ResponsiveContainer>
        ) : (
          breakdownByMachine.length === 0
            ? <p className="text-slate-500 text-sm text-center py-8">No breakdown data</p>
            : <ResponsiveContainer width="100%" height={280}>
                <BarChart data={breakdownByMachine}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                  <XAxis dataKey="id" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip {...chartStyle} />
                  <Bar dataKey="count" fill="#ef4444" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
