import { AlertTriangle, Inbox } from 'lucide-react';
import { Button } from './Button';

export function Skeleton({ className = 'h-24 w-full' }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-surface-elevated border border-border-subtle ${className}`}
      aria-hidden="true"
    />
  );
}

export function EmptyState({ title = 'Nothing here yet', description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="h-14 w-14 rounded-lg bg-brand-soft text-brand flex items-center justify-center mb-4">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      {description && <p className="text-sm text-text-muted mt-1 max-w-sm">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data', onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center text-center py-10 px-4 border border-data-red/30 bg-data-red/10 rounded-lg"
    >
      <div className="h-12 w-12 rounded-md bg-data-red/20 text-data-red flex items-center justify-center mb-3">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-text-primary">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          Retry
        </Button>
      )}
    </div>
  );
}
