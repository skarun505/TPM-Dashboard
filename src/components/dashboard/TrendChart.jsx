import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useData } from '../../context/DataContext';
import { format } from 'date-fns';

const chartStyle = {
  contentStyle: { background: '#1e2235', border: '1px solid #2a2d3e', borderRadius: 8, color: '#f1f5f9', fontSize: 12 },
};

export default function TrendChart({ type = 'MTTR' }) {
  const { state: { rawData } } = useData();
  if (!rawData) return null;

  const maint = rawData.maintenance || [];

  const grouped = {};
  maint.forEach(m => {
    const dateVal = m['Service Date'] || m['Last Breakdown Date'];
    if (!dateVal || !m.MTTR) return;
    const key = format(new Date(dateVal), 'dd MMM');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(m.MTTR);
  });

  const data = Object.entries(grouped)
    .slice(-8)
    .map(([date, vals]) => ({ date, value: Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) }));

  const color = type === 'MTTR' ? '#8b5cf6' : '#3b82f6';
  const label = type === 'MTTR' ? 'MTTR (Minutes)' : 'MTBF (Hours)';

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">{label} Trend</h3>
      {data.length === 0 ? (
        <div className="h-[180px] flex items-center justify-center text-slate-500 text-sm">No trend data available</div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip {...chartStyle} />
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
