const cfg = {
  Running:   { bg: 'bg-green-dim', text: 'text-green', dot: 'bg-green', pulse: '' },
  Breakdown: { bg: 'bg-red-dim',   text: 'text-red',   dot: 'bg-red',   pulse: 'pulse-red' },
  Attention: { bg: 'bg-yellow-dim',text: 'text-yellow', dot: 'bg-yellow',pulse: 'pulse-yellow' },
  'PM Due':  { bg: 'bg-blue-dim',  text: 'text-blue',  dot: 'bg-blue',  pulse: '' },
  Overdue:   { bg: 'bg-red-dim',   text: 'text-red',   dot: 'bg-red',   pulse: 'pulse-red' },
  Unknown:   { bg: 'bg-border',    text: 'text-slate-400', dot: 'bg-slate-400', pulse: '' },
};

export default function StatusBadge({ status = 'Unknown', size = 'md' }) {
  const c = cfg[status] || cfg['Unknown'];
  const sz = size === 'sm' ? 'text-[10px] px-2 py-0.5' : size === 'lg' ? 'text-sm px-4 py-1.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${c.bg} ${c.text} ${sz}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${c.pulse}`} />
      {status}
    </span>
  );
}
