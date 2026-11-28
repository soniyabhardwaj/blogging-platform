import { ArrowDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryError } from '@/components/ui/QueryError';
import { Spinner } from '@/components/ui/Spinner';
import { useInView } from '@/hooks';
import { cn } from '@/lib/cn';
import type { ArticleQuery } from '@/types/domain';
import { useArticleFeed } from './hooks';
import { StoryRow, StoryRowSkeleton, StoryTile, StoryTileSkeleton } from './StoryCards';

interface ArticleFeedProps {
  query: Omit<ArticleQuery, 'cursor' | 'limit'>;
  layout?: 'rows' | 'tiles';
  showTopic?: boolean;
  empty: { title: string; body?: ReactNode; action?: ReactNode };
  /** Optional render of the result count line, given the total. */
  header?: (total: number, fetching: boolean) => ReactNode;
}

/**
 * Infinite feed with every state handled: skeletons on first load, error with
 * retry, an empty state written for the context, auto-loading as you near the
 * bottom (IntersectionObserver) and a "Load more" button as a keyboard fallback.
 */
export function ArticleFeed({ query, layout = 'rows', showTopic = true, empty, header }: ArticleFeedProps) {
  const feed = useArticleFeed(query, layout === 'tiles' ? 9 : 8);
  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];
  const total = feed.data?.pages[0]?.total ?? 0;

  const sentinel = useInView<HTMLDivElement>(() => void feed.fetchNextPage(), {
    enabled: feed.hasNextPage && !feed.isFetchingNextPage,
  });

  if (feed.isError && !feed.data) {
    return <QueryError error={feed.error} onRetry={() => feed.refetch()} title="Stories didn’t load" />;
  }

  if (feed.isLoading) {
    return (
      <div aria-busy="true" aria-label="Loading stories">
        {layout === 'tiles' ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <StoryTileSkeleton key={i} />)}
          </div>
        ) : (
          Array.from({ length: 4 }, (_, i) => <StoryRowSkeleton key={i} />)
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState eyebrow="No stories" title={empty.title} body={empty.body} action={empty.action} />;
  }

  return (
    <div>
      {header?.(total, feed.isFetching && !feed.isFetchingNextPage)}
      <div
        className={cn(
          'transition-opacity duration-200',
          feed.isPlaceholderData && 'opacity-50',
          layout === 'tiles' && 'grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {items.map((a) =>
          layout === 'tiles' ? <StoryTile key={a.id} article={a} showTopic={showTopic} /> : <StoryRow key={a.id} article={a} showTopic={showTopic} />,
        )}
      </div>

      <div ref={sentinel} className="flex justify-center pt-10">
        {feed.isFetchingNextPage ? (
          <Spinner label="Loading more stories" className="text-ink-muted" />
        ) : feed.hasNextPage ? (
          <Button variant="secondary" onClick={() => feed.fetchNextPage()} leftIcon={<ArrowDown size={15} />}>
            Load more stories
          </Button>
        ) : (
          items.length > 4 && (
            <p className="eyebrow flex items-center gap-3 text-ink-faint">
              <span className="h-px w-8 bg-rule-strong" /> You’ve reached the end <span className="h-px w-8 bg-rule-strong" />
            </p>
          )
        )}
      </div>
      {feed.isFetchNextPageError && (
        <QueryError compact error={feed.error} onRetry={() => feed.fetchNextPage()} />
      )}
    </div>
  );
}
