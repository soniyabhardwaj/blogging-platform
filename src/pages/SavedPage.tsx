import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, BookmarkX, Search, X } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { TopicLabel } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CoverImage } from '@/components/ui/CoverImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton } from '@/components/ui/Skeleton';
import { TOPICS, getTopic } from '@/content/topics';
import { useBookmarks } from '@/features/interactions/hooks';
import { useDebounce } from '@/hooks';
import { cn } from '@/lib/cn';
import { timeAgo } from '@/lib/date';
import { errorMessage, services } from '@/services';
import type { SavedArticle, TopicSlug } from '@/types/domain';

/** Reading list: search, filter by topic, sort, and remove (with undo). */
export default function SavedPage() {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search.trim(), 250);
  const [topic, setTopic] = useState<TopicSlug | null>(null);
  const [sort, setSort] = useState<'recent' | 'oldest' | 'shortest'>('recent');
  const { data, isLoading, isError, error, refetch, isFetching } = useBookmarks(debounced);
  const client = useQueryClient();

  const topicsInList = useMemo(() => TOPICS.filter((t) => data?.some((s) => s.article.topic === t.slug)), [data]);
  const items = useMemo(() => {
    const list = (data ?? []).filter((s) => !topic || s.article.topic === topic);
    if (sort === 'oldest') return [...list].reverse();
    if (sort === 'shortest') return [...list].sort((a, b) => a.article.readingMinutes - b.article.readingMinutes);
    return list;
  }, [data, topic, sort]);
  const totalMinutes = items.reduce((n, s) => n + s.article.readingMinutes, 0);

  const remove = async (saved: SavedArticle) => {
    try {
      await services.interactions.setBookmarked(saved.article.id, false);
      await client.invalidateQueries({ queryKey: ['viewer'] });
      toast('Removed from your reading list.', {
        action: {
          label: 'Undo',
          onClick: async () => {
            await services.interactions.setBookmarked(saved.article.id, true);
            await client.invalidateQueries({ queryKey: ['viewer'] });
          },
        },
      });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <title>Saved stories · INK & SOUL</title>
      <div className="container-page pt-12 md:pt-16">
        <header className="border-b border-rule pb-8">
          <p className="eyebrow text-ink-muted">Your library</p>
          <h1 className="mt-3 font-serif text-headline-xl font-medium text-ink">Saved for later</h1>
          {data && data.length > 0 && (
            <p className="mt-3 font-sans text-sm text-ink-muted" aria-live="polite">
              {items.length} {items.length === 1 ? 'story' : 'stories'} · about {totalMinutes} minutes of reading
            </p>
          )}
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <aside className="space-y-8 lg:col-span-3">
            <div>
              <label htmlFor="saved-search" className="eyebrow text-ink-muted">Search saved</label>
              <div className="relative mt-3">
                <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
                <input
                  id="saved-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Title, writer or tag"
                  className="h-10 w-full rounded-sm border border-rule-strong bg-paper-raised pr-8 pl-9 font-sans text-sm text-ink outline-none placeholder:text-ink-faint focus-visible:border-ink [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                  <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute top-1/2 right-2 -translate-y-1/2 text-ink-muted hover:text-ink">
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            {topicsInList.length > 0 && (
              <div>
                <p className="eyebrow text-ink-muted" id="saved-topic-label">Topic</p>
                <ul className="mt-3 space-y-1" aria-labelledby="saved-topic-label">
                  <li>
                    <FilterButton active={!topic} onClick={() => setTopic(null)}>All topics</FilterButton>
                  </li>
                  {topicsInList.map((t) => (
                    <li key={t.slug}>
                      <FilterButton active={topic === t.slug} onClick={() => setTopic(t.slug)}>
                        {t.name}
                        <span className="text-ink-faint numerals">{data?.filter((s) => s.article.topic === t.slug).length}</span>
                      </FilterButton>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <label htmlFor="saved-sort" className="eyebrow text-ink-muted">Sort</label>
              <select
                id="saved-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="mt-3 h-10 w-full rounded-sm border border-rule-strong bg-paper-raised px-3 font-sans text-sm text-ink outline-none focus-visible:border-ink"
              >
                <option value="recent">Recently saved</option>
                <option value="oldest">Oldest first</option>
                <option value="shortest">Shortest read first</option>
              </select>
            </div>
          </aside>

          <section className="lg:col-span-9" aria-busy={isFetching}>
            {isError ? (
              <QueryError error={error} onRetry={() => refetch()} />
            ) : isLoading ? (
              <div className="space-y-6">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
            ) : data && data.length === 0 && !debounced ? (
              <EmptyState
                icon={<Bookmark size={20} />}
                title="Nothing saved yet"
                body="When a story deserves a second read, tap the bookmark and it’ll wait for you here."
                action={
                  <Button asChild>
                    <Link to="/explore">Find something to read</Link>
                  </Button>
                }
              />
            ) : items.length === 0 ? (
              <EmptyState
                title={debounced ? `No saved stories match “${debounced}”` : 'No saved stories in this topic'}
                body="Try another word or clear the filters."
                action={
                  <Button variant="secondary" onClick={() => { setSearch(''); setTopic(null); }}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-rule border-y border-rule">
                {items.map((saved) => (
                  <li key={saved.article.id} className="grid grid-cols-[5.5rem_1fr] gap-4 py-6 sm:grid-cols-[9rem_1fr_auto] sm:gap-6">
                    <Link to={`/stories/${saved.article.slug}`} tabIndex={-1} aria-hidden="true">
                      <CoverImage src={saved.article.coverUrl} alt="" ratio={4 / 3} widths={[200, 360]} sizes="9rem" fallbackLabel={getTopic(saved.article.topic)?.name} />
                    </Link>
                    <div className="min-w-0">
                      <TopicLabel topic={saved.article.topic} />
                      <h2 className="mt-1.5 font-serif text-headline-s font-semibold text-ink">
                        <Link to={`/stories/${saved.article.slug}`} className="story-link">{saved.article.title}</Link>
                      </h2>
                      <p className="mt-1.5 font-sans text-[0.8125rem] text-ink-muted">
                        {saved.article.author.name} · {saved.article.readingMinutes} min read · Saved {timeAgo(saved.savedAt)}
                      </p>
                    </div>
                    <div className="col-start-2 sm:col-start-auto">
                      <Button variant="ghost" size="sm" leftIcon={<BookmarkX size={15} />} onClick={() => remove(saved)}>
                        Remove<span className="sr-only"> “{saved.article.title}”</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left font-sans text-sm transition-colors',
        active ? 'bg-ink/[0.07] font-medium text-ink' : 'text-ink-muted hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}
