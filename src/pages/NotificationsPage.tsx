import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMarkNotificationsRead, useNotifications } from '@/features/activity/hooks';
import { NotificationList } from '@/features/activity/NotificationList';
import { cn } from '@/lib/cn';
import type { NotificationType } from '@/types/domain';

const FILTERS: Array<{ id: 'all' | NotificationType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'like', label: 'Likes' },
  { id: 'comment', label: 'Responses' },
  { id: 'follow', label: 'Follows' },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | NotificationType>('all');
  const { data, isLoading, isError, error, refetch } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const unread = data?.unread ?? 0;

  // Opening the page marks everything as read (the dots stay visible until the next visit).
  const { mutate } = markRead;
  useEffect(() => {
    if (unread > 0) mutate();
  }, [unread, mutate]);

  const items = (data?.items ?? []).filter((n) => filter === 'all' || n.type === filter || (filter === 'comment' && n.type === 'reply'));

  return (
    <>
      <title>Notifications · INK & SOUL</title>
      <div className="container-page max-w-3xl pt-12 md:pt-16">
        <header className="border-b border-rule pb-6">
          <p className="eyebrow text-ink-muted">Activity</p>
          <h1 className="mt-3 font-serif text-headline-xl font-medium text-ink">Notifications</h1>
        </header>
        <div role="tablist" aria-label="Filter notifications" className="mt-6 flex gap-5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              type="button"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'font-sans text-sm font-medium transition-colors',
                filter === f.id ? 'text-ink underline decoration-accent-text decoration-2 underline-offset-[6px]' : 'text-ink-muted hover:text-ink',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="mt-6">
          {isError ? (
            <QueryError error={error} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Bell size={20} />}
              title={filter === 'all' ? 'Nothing yet' : 'Nothing here yet'}
              body="When people like your stories, respond to them or follow you, it shows up here."
              action={
                <Button asChild>
                  <Link to="/write">Write a story</Link>
                </Button>
              }
            />
          ) : (
            <NotificationList items={items} />
          )}
        </div>
      </div>
    </>
  );
}
