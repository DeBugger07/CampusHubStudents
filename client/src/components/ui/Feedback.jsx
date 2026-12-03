import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';

/** Shown while data is loading. */
export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="loading-block">
      <Loader2 size={26} className="spinner" />
      <span>{label}</span>
    </div>
  );
}

/** Shown when a list has no rows. */
export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon size={24} />
      </div>
      <p className="empty-state__title">{title}</p>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

/** Shown when loading failed. Always offer a way to retry. */
export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title={error?.title ?? 'Something went wrong'}
      description={error?.message}
      action={
        onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}
