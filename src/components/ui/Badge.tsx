import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { getTopic } from '@/content/topics';
import { cn } from '@/lib/cn';
import type { ArticleStatus, TopicSlug } from '@/types/domain';

/** Topic label in the editorial "eyebrow" style. Links to the topic page. */
export function TopicLabel({ topic, className, asLink = true }: { topic: TopicSlug; className?: string; asLink?: boolean }) {
  const name = getTopic(topic)?.name ?? topic;
  const classes = cn('eyebrow text-accent-text', className);
  return asLink ? (
    <Link to={`/topics/${topic}`} className={cn(classes, 'transition-colors hover:text-ink')}>
      {name}
    </Link>
  ) : (
    <span className={classes}>{name}</span>
  );
}

/** A tag: monospace "#name" text, no pill. Active tags sit on a peach block. */
export function TagChip({ tag, count, active, className }: { tag: string; count?: number; active?: boolean; className?: string }) {
  return (
    <Link
      to={`/tags/${tag}`}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex items-baseline gap-1 px-1 py-0.5 font-mono text-[0.78rem] transition-colors',
        active ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:bg-accent hover:text-accent-ink',
        className,
      )}
    >
      <span aria-hidden="true" className="opacity-60">#</span>
      {tag}
      {count !== undefined && <span className="opacity-60 numerals">{count}</span>}
    </Link>
  );
}

/** Draft/published status. Uses text and a shape, not colour alone. */
export function StatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 font-mono text-[0.68rem] font-medium tracking-wide uppercase',
        status === 'published' ? 'bg-success/12 text-success' : 'bg-accent text-accent-ink',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 rounded-full', status === 'published' ? 'bg-success' : 'border border-accent-ink')}
      />
      {status === 'published' ? 'Published' : 'Draft'}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded-sm border border-rule-strong bg-paper-raised px-1.5 font-mono text-[0.6875rem] text-ink-muted">
      {children}
    </kbd>
  );
}
