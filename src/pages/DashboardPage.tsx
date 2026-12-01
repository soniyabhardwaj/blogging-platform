import { Eye, FileText, Heart, MessageCircle, MoreHorizontal, PenLine, Send, Trash2, Undo2, Users } from 'lucide-react';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/Menu';
import { ConfirmDialog } from '@/components/ui/Modal';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton } from '@/components/ui/Skeleton';
import { getTopic } from '@/content/topics';
import { useDeleteArticle, useMyArticles, usePublishArticle, useUnpublishArticle } from '@/features/articles/hooks';
import { useAuth } from '@/features/auth/auth-context';
import { useAnalytics, useNotifications } from '@/features/activity/hooks';
import { NotificationList } from '@/features/activity/NotificationList';
import { useAuthorStats } from '@/features/profile/hooks';
import { cn } from '@/lib/cn';
import { formatPublishDate, timeAgo } from '@/lib/date';
import { formatCount } from '@/lib/text';
import { errorMessage } from '@/services';
import type { ArticleSummary } from '@/types/domain';

// Recharts is only needed here, so it loads with the chart, not with the dashboard shell.
const PerformanceChart = lazy(() => import('@/features/activity/PerformanceChart').then((m) => ({ default: m.PerformanceChart })));

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'stories', label: 'Stories' },
  { id: 'activity', label: 'Recent activity' },
];

/** Writer's home: stats, analytics, story management and recent activity, with a section sidebar. */
export default function DashboardPage() {
  const { session, profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const filter = (['all', 'published', 'draft'] as const).find((f) => f === params.get('status')) ?? 'all';
  const stats = useAuthorStats(session?.userId);
  const stories = useMyArticles('all');

  const visible = stories.data?.filter((a) => filter === 'all' || a.status === filter) ?? [];
  const counts = {
    all: stories.data?.length ?? 0,
    published: stories.data?.filter((a) => a.status === 'published').length ?? 0,
    draft: stories.data?.filter((a) => a.status === 'draft').length ?? 0,
  };

  return (
    <>
      <title>Your stories · INK & SOUL</title>
      <div className="container-page pt-12 md:pt-16">
        <header className="flex flex-col gap-6 border-b-2 border-ink pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow inline-block bg-accent px-3 py-1.5 text-accent-ink">Dashboard</p>
            <h1 className="mt-4 font-serif text-display font-medium text-ink">
              {profile ? `Good to see you, ${profile.name.split(' ')[0]}.` : 'Your stories'}
            </h1>
          </div>
          <Button asChild size="lg">
            <Link to="/write">
              <PenLine size={16} aria-hidden="true" /> New story
            </Link>
          </Button>
        </header>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          <nav aria-label="Dashboard sections" className="sticky top-16 z-10 -mx-5 border-b border-rule bg-paper px-5 md:-mx-8 md:px-8 lg:top-24 lg:col-span-3 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:px-0 lg:pt-10 xl:col-span-2">
            <ul className="scrollbar-none flex gap-5 overflow-x-auto py-3 lg:flex-col lg:gap-1 lg:py-0">
              {SECTIONS.map((sec, i) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="flex items-baseline gap-2 py-2 font-sans text-sm whitespace-nowrap text-ink-muted transition-colors hover:bg-accent hover:text-accent-ink lg:px-3">
                    <span className="hidden font-mono text-[0.68rem] opacity-60 numerals lg:inline" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    {sec.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 lg:col-span-9 xl:col-span-10">
        <section id="overview" aria-labelledby="stats-heading" className="mt-10 scroll-mt-32">
          <h2 id="stats-heading" className="sr-only">Your statistics</h2>
          {stats.isError ? (
            <QueryError compact error={stats.error} onRetry={() => stats.refetch()} />
          ) : (
            <dl className="grid grid-cols-2 border-t-2 border-ink md:grid-cols-3 lg:grid-cols-6">
              <StatTile icon={<FileText size={16} />} label="Published" value={stats.data?.published} />
              <StatTile icon={<PenLine size={16} />} label="Drafts" value={stats.data?.drafts} />
              <StatTile icon={<Eye size={16} />} label="Total reads" value={stats.data?.totalViews} lead />
              <StatTile icon={<Heart size={16} />} label="Likes" value={stats.data?.totalLikes} />
              <StatTile icon={<MessageCircle size={16} />} label="Responses" value={stats.data?.totalComments} />
              <StatTile icon={<Users size={16} />} label="Followers" value={stats.data?.followers} />
            </dl>
          )}
        </section>

        <AnalyticsSection />

        <section id="stories" aria-labelledby="stories-heading" className="mt-14 scroll-mt-32">
          <div className="flex flex-col gap-4 border-t-2 border-ink sm:flex-row sm:items-start sm:justify-between">
            <h2 id="stories-heading" className="eyebrow -mt-px inline-block bg-accent px-3 py-1.5 text-accent-ink">Manage stories</h2>
            <div role="tablist" aria-label="Filter stories" className="flex gap-1 sm:mt-1">
              {(['all', 'published', 'draft'] as const).map((f) => (
                <button
                  key={f}
                  role="tab"
                  type="button"
                  aria-selected={filter === f}
                  onClick={() => setParams(f === 'all' ? {} : { status: f }, { replace: true })}
                  className={cn(
                    'px-2 py-1 font-sans text-sm font-medium capitalize transition-colors',
                    filter === f ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:bg-accent-soft hover:text-ink',
                  )}
                >
                  {f === 'draft' ? 'Drafts' : f} <span className="font-mono text-[0.72rem] opacity-70 numerals">{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            {stories.isError ? (
              <QueryError error={stories.error} onRetry={() => stories.refetch()} />
            ) : stories.isLoading ? (
              <div className="space-y-3" aria-busy="true">
                {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                title={filter === 'draft' ? 'No drafts in progress' : filter === 'published' ? 'Nothing published yet' : 'Your desk is clear'}
                body="Every story here starts as a private draft. Publish when it’s ready, or keep refining."
                action={
                  <Button asChild>
                    <Link to="/write">Start a new story</Link>
                  </Button>
                }
              />
            ) : (
              <StoriesTable stories={visible} />
            )}
          </div>
        </section>

        <ActivitySection />
          </div>
        </div>
      </div>
    </>
  );
}

function AnalyticsSection() {
  const [days, setDays] = useState(30);
  const { data, isLoading, isError, error, refetch } = useAnalytics(days);
  return (
    <section id="analytics" aria-labelledby="analytics-heading" className="mt-14 scroll-mt-32">
      <div className="flex items-start justify-between border-t-2 border-ink">
        <h2 id="analytics-heading" className="eyebrow -mt-px inline-block bg-accent px-3 py-1.5 text-accent-ink">Reads & likes</h2>
        <div role="radiogroup" aria-label="Time range" className="mt-1 flex gap-1">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={days === d}
              onClick={() => setDays(d)}
              className={cn('px-2 py-1 font-mono text-[0.75rem] transition-colors', days === d ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:bg-accent-soft hover:text-ink')}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6">
        {isError ? (
          <QueryError compact error={error} onRetry={() => refetch()} />
        ) : isLoading || !data ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <PerformanceChart data={data} />
          </Suspense>
        )}
      </div>
    </section>
  );
}

function ActivitySection() {
  const { data, isLoading, isError, error, refetch } = useNotifications();
  const items = data?.items.slice(0, 6) ?? [];
  return (
    <section id="activity" aria-labelledby="activity-heading" className="mt-14 scroll-mt-32">
      <div className="flex items-start justify-between border-t-2 border-ink">
        <h2 id="activity-heading" className="eyebrow -mt-px inline-block bg-accent px-3 py-1.5 text-accent-ink">Recent activity</h2>
        <Link to="/notifications" className="mt-1.5 font-sans text-[0.8125rem] font-medium text-ink-muted hover:text-accent-text">
          All notifications
        </Link>
      </div>
      <div className="mt-4">
        {isError ? (
          <QueryError compact error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : items.length === 0 ? (
          <p className="py-6 font-sans text-sm text-ink-muted">No activity yet. Likes, responses and new followers will appear here.</p>
        ) : (
          <NotificationList items={items} compact />
        )}
      </div>
    </section>
  );
}

function StatTile({ icon, label, value, lead = false }: { icon: ReactNode; label: string; value: number | undefined; lead?: boolean }) {
  return (
    <div className={cn('border-b border-rule p-5 lg:border-r lg:last:border-r-0', lead ? 'bg-accent text-accent-ink' : 'bg-paper')}>
      <dt className={cn('flex items-center gap-2 font-mono text-[0.68rem] tracking-wider uppercase', lead ? 'text-accent-ink' : 'text-ink-muted')}>
        <span aria-hidden="true">{icon}</span> {label}
      </dt>
      <dd className="mt-3 font-serif text-[2.6rem] leading-none font-medium tracking-[-0.02em] numerals">
        {value === undefined ? <Skeleton className="h-9 w-16" /> : formatCount(value)}
      </dd>
    </div>
  );
}

function StoriesTable({ stories }: { stories: ArticleSummary[] }) {
  return (
    <>
      {/* Desktop: a real table for screen readers and scanning */}
      <table className="hidden w-full border-collapse text-left md:table">
        <thead>
          <tr className="border-b border-ink font-mono text-[0.68rem] tracking-wider text-ink-muted uppercase">
            <th scope="col" className="py-3 pr-4 font-medium">Story</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Reads</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Likes</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Responses</th>
            <th scope="col" className="py-3 pl-4"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {stories.map((a) => (
            <tr key={a.id} className="group transition-colors hover:bg-accent-soft">
              <td className="max-w-md py-4 pr-4">
                <Link to={a.status === 'published' ? `/stories/${a.slug}` : `/write/${a.id}`} className="font-serif text-[1.08rem] leading-snug font-medium text-ink hover:text-accent-text">
                  {a.title || 'Untitled draft'}
                </Link>
                <p className="mt-1 font-sans text-xs text-ink-muted">
                  {getTopic(a.topic)?.name} · {a.status === 'published' && a.publishedAt ? `Published ${formatPublishDate(a.publishedAt)}` : `Edited ${timeAgo(a.updatedAt)}`} · {a.readingMinutes} min
                </p>
              </td>
              <td className="px-4 py-4"><StatusBadge status={a.status} /></td>
              <td className="px-4 py-4 text-right font-sans text-sm text-ink numerals">{a.status === 'published' ? formatCount(a.viewsCount) : '–'}</td>
              <td className="px-4 py-4 text-right font-sans text-sm text-ink numerals">{a.status === 'published' ? formatCount(a.likesCount) : '–'}</td>
              <td className="px-4 py-4 text-right font-sans text-sm text-ink numerals">{a.status === 'published' ? formatCount(a.commentsCount) : '–'}</td>
              <td className="py-4 pl-4 text-right"><StoryActions article={a} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile: stacked cards */}
      <ul className="divide-y divide-rule border-y border-ink md:hidden">
        {stories.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3 py-4">
            <div className="min-w-0">
              <Link to={a.status === 'published' ? `/stories/${a.slug}` : `/write/${a.id}`} className="font-serif text-lg leading-snug font-medium text-ink">
                {a.title || 'Untitled draft'}
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-3 font-sans text-xs text-ink-muted">
                <StatusBadge status={a.status} />
                {a.status === 'published' ? (
                  <span>{formatCount(a.viewsCount)} reads · {formatCount(a.likesCount)} likes</span>
                ) : (
                  <span>Edited {timeAgo(a.updatedAt)}</span>
                )}
              </div>
            </div>
            <StoryActions article={a} />
          </li>
        ))}
      </ul>
    </>
  );
}

function StoryActions({ article }: { article: ArticleSummary }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const publish = usePublishArticle();
  const unpublish = useUnpublishArticle();
  const remove = useDeleteArticle();
  const isPublished = article.status === 'published';

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <Menu>
        <MenuTrigger aria-label={`Actions for “${article.title || 'Untitled draft'}”`} className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-ink-muted hover:bg-accent-soft hover:text-ink">
          <MoreHorizontal size={18} />
        </MenuTrigger>
        <MenuContent>
          {isPublished && (
            <MenuItem icon={<Eye />} onSelect={() => navigate(`/stories/${article.slug}`)}>
              View story
            </MenuItem>
          )}
          <MenuItem icon={<PenLine />} onSelect={() => navigate(`/write/${article.id}`)}>
            Edit
          </MenuItem>
          {isPublished ? (
            <MenuItem icon={<Undo2 />} onSelect={() => run(() => unpublish.mutateAsync(article.id), 'Moved back to drafts.')}>
              Unpublish
            </MenuItem>
          ) : (
            <MenuItem icon={<Send />} onSelect={() => run(() => publish.mutateAsync(article.id), 'Story published.')}>
              Publish now
            </MenuItem>
          )}
          <MenuSeparator />
          <MenuItem icon={<Trash2 />} tone="danger" onSelect={() => setConfirm(true)}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this story?"
        description={
          <>
            “{article.title || 'Untitled draft'}” will be permanently deleted{isPublished ? ', along with its likes and responses' : ''}. This can’t be undone.
          </>
        }
        confirmLabel="Delete story"
        tone="danger"
        onConfirm={() => run(() => remove.mutateAsync(article.id), 'Story deleted.')}
      />
    </>
  );
}
