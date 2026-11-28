import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface EmptyStateProps {
  eyebrow?: string;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
  tone?: 'neutral' | 'error';
}

/** Used for empty lists, no-results and error states, with copy written per context. */
export function EmptyState({ eyebrow, title, body, action, icon, className, tone = 'neutral' }: EmptyStateProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={cn('mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center', className)}
    >
      {icon && (
        <div
          className={cn(
            'mb-5 flex h-12 w-12 items-center justify-center rounded-full border',
            tone === 'error' ? 'border-danger/40 text-danger' : 'border-rule-strong text-ink-muted',
          )}
        >
          {icon}
        </div>
      )}
      {eyebrow && <p className="eyebrow mb-3 text-ink-muted">{eyebrow}</p>}
      <h2 className="font-serif text-headline-m font-medium text-ink">{title}</h2>
      {body && <div className="mt-3 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{body}</div>}
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}
