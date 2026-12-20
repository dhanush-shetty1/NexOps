import { classNames } from '../../utils/format';

export function Card({ title, subtitle, action, className, children }) {
  return (
    <section
      className={classNames(
        'bg-surface-base border border-border rounded-lg p-5 shadow-card',
        className
      )}
    >
      {(title || action) && (
        <header className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-border-subtle">
          <div>
            {title && <h2 className="text-base font-semibold text-text-primary">{title}</h2>}
            {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, caption, icon: Icon, accentClass = 'text-brand bg-brand-soft' }) {
  return (
    <div className="bg-surface-base border border-border rounded-lg p-5 shadow-card flex items-start justify-between gap-4">
      <div>
        <div className="text-3xl font-bold text-text-primary tabular-nums">{value}</div>
        <div className="text-sm text-text-secondary mt-1">{label}</div>
        {caption && <div className="text-xs text-text-muted mt-0.5">{caption}</div>}
      </div>
      {Icon && (
        <div
          className={classNames(
            'h-11 w-11 rounded-md flex items-center justify-center shrink-0',
            accentClass
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
