const SEVERITY_COLORS = {
  critical: 'bg-data-red',
  high: 'bg-data-orange',
  medium: 'bg-data-amber',
  low: 'bg-data-blue',
};

export function SeverityBars({ data = [] }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="space-y-4 py-2">
      {data.map(({ severity, count }) => {
        const width = Math.round((count / max) * 100);
        return (
          <div key={severity}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="capitalize text-text-secondary font-medium">{severity}</span>
              <span className="font-mono text-text-primary tabular-nums">{count}</span>
            </div>
            <div className="h-3 rounded-full bg-surface-elevated overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${SEVERITY_COLORS[severity] || 'bg-brand'}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
