import { classNames } from '../../utils/format';

const VARIANT_CLASSES = {
  healthy: 'text-data-green border-data-green/30 bg-data-green/10',
  success: 'text-data-green border-data-green/30 bg-data-green/10',
  resolved: 'text-data-green border-data-green/30 bg-data-green/10',
  degraded: 'text-data-amber border-data-amber/30 bg-data-amber/10',
  investigating: 'text-data-amber border-data-amber/30 bg-data-amber/10',
  rolled_back: 'text-data-amber border-data-amber/30 bg-data-amber/10',
  medium: 'text-data-amber border-data-amber/30 bg-data-amber/10',
  high: 'text-data-orange border-data-orange/30 bg-data-orange/10',
  down: 'text-data-red border-data-red/30 bg-data-red/10',
  failed: 'text-data-red border-data-red/30 bg-data-red/10',
  open: 'text-data-red border-data-red/30 bg-data-red/10',
  critical: 'text-data-red border-data-red/40 bg-data-red/15',
  low: 'text-data-blue border-data-blue/30 bg-data-blue/10',
  dev: 'text-data-blue border-data-blue/30 bg-data-blue/10',
  staging: 'text-data-amber border-data-amber/30 bg-data-amber/10',
  production: 'text-brand border-brand/30 bg-brand-soft',
};

const LABELS = {
  rolled_back: 'Rolled back',
};

export function Badge({ value, className }) {
  const key = String(value || '').toLowerCase();
  const label = LABELS[key] || (value ? key.charAt(0).toUpperCase() + key.slice(1) : '—');
  const style = VARIANT_CLASSES[key] || 'text-text-secondary border-border bg-surface-elevated';

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full border text-xs font-medium whitespace-nowrap',
        style,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
