import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  success: 'var(--color-data-green)',
  failed: 'var(--color-data-red)',
  rolled_back: 'var(--color-data-amber)',
};

const LABELS = {
  success: 'Success',
  failed: 'Failed',
  rolled_back: 'Rolled back',
};

export function OutcomeDonut({ data = [] }) {
  const chartData = data.map((d) => ({ ...d, label: LABELS[d.name] || d.name }));
  const total = chartData.reduce((acc, item) => acc + item.value, 0);

  if (total === 0) {
    return <p className="text-sm text-text-muted py-16 text-center">No deployments in this range.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="68%"
            startAngle={180}
            endAngle={0}
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name] || 'var(--color-brand-default)'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface-raised)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: '10px',
              color: 'var(--color-text-primary)',
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
