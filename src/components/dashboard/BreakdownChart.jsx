import { useData } from '../../context/DataContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = { Running: '#22c55e', Breakdown: '#ef4444', Attention: '#f59e0b',
                 Critical: '#ef4444', 'Non-Critical': '#f59e0b', Other: '#3b82f6' };

const tooltipStyle = {
  contentStyle: { background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }
};

export default function BreakdownChart() {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  let data = [];

  if (rawData.kpis) {
    // Spare-parts workbook — show critical vs non-critical pie
    const { criticalSpares, nonCriticalSpares } = rawData.kpis;
    data = [
      { name: 'Critical',     value: criticalSpares },
      { name: 'Non-Critical', value: nonCriticalSpares },
    ].filter(d => d.value > 0);
  } else {
    // Legacy machine-status workbook
    const { meta } = rawData;
    data = [
      { name: 'Running',   value: meta.totalRunning },
      { name: 'Breakdown', value: meta.totalBreakdowns },
      { name: 'Attention', value: meta.totalAttention },
    ].filter(d => d.value > 0);
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">
        {rawData.kpis ? 'Spare Parts Breakdown' : 'Breakdown Summary'}
      </h3>
      {data.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-12">No data to display</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
              {data.map((entry) => <Cell key={entry.name} fill={COLORS[entry.name] || '#8b5cf6'} />)}
            </Pie>
            <Tooltip {...tooltipStyle} />
            <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
