import { RotateCcw, WifiOff } from 'lucide-react';
import { errorMessage } from '@/services';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

/** Standard error state for failed queries: says what happened and offers a retry. */
export function QueryError({ error, onRetry, title = 'This section didn’t load', compact = false }: { error: unknown; onRetry?: () => void; title?: string; compact?: boolean }) {
  if (compact) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 border-y border-rule py-4 font-sans text-sm text-ink-muted">
        <WifiOff size={16} className="text-danger" aria-hidden="true" />
        <span>{errorMessage(error)}</span>
        {onRetry && (
          <Button size="sm" variant="secondary" onClick={onRetry} leftIcon={<RotateCcw size={13} />}>
            Try again
          </Button>
        )}
      </div>
    );
  }
  return (
    <EmptyState
      tone="error"
      icon={<WifiOff size={20} />}
      title={title}
      body={errorMessage(error)}
      action={
        onRetry && (
          <Button variant="secondary" onClick={onRetry} leftIcon={<RotateCcw size={15} />}>
            Try again
          </Button>
        )
      }
    />
  );
}
