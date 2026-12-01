import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { TOPICS, getTopic, isTopicSlug } from '@/content/topics';
import { ArticleFeed } from '@/features/articles/ArticleFeed';
import { cn } from '@/lib/cn';
import type { ArticleSort } from '@/types/domain';

const SORTS: Array<{ value: ArticleSort; label: string }> = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Popular' },
  { value: 'discussed', label: 'Most discussed' },
];

const isSort = (v: string | null): v is ArticleSort => SORTS.some((s) => s.value === v);

/**
 * Search + filter + sort, all stored in the URL (?q=&topic=&sort=), so results
 * are shareable, survive refresh and work with the back button.
 */
export default function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const topicParam = params.get('topic');
  const topic = isTopicSlug(topicParam) ? topicParam : undefined;
  const sortParam = params.get('sort');
  const sort: ArticleSort = isSort(sortParam) ? sortParam : 'latest';

  // The input is local state, pushed to the URL 300 ms after typing stops.
  const [input, setInput] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Remember the last value *we* pushed. When the URL catches up to it, don't
  // touch the input: the user may already have typed more. Only changes that
  // come from elsewhere (header search, back button) overwrite the input.
  const [pushedQ, setPushedQ] = useState<string | null>(null);
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    if (q !== pushedQ) setInput(q);
  }

  const onSearchInput = (value: string) => {
    setInput(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const trimmed = value.trim();
      setPushedQ(trimmed);
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) next.set('q', trimmed);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 300);
  };

  const update = (key: string, value: string | null) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  };

  const clearAll = () => {
    window.clearTimeout(timer.current);
    setInput('');
    setParams(new URLSearchParams());
  };

  const topicName = getTopic(topic)?.name;
  const hasFilters = !!(q || topic || sort !== 'latest');

  return (
    <>
      <title>{q ? `“${q}” · Search · INK & SOUL` : 'Explore stories · INK & SOUL'}</title>
      <section className="border-b border-rule">
        <div className="container-page pt-12 pb-10 md:pt-16">
          <p className="eyebrow text-ink-muted">Explore</p>
          <h1 className="mt-4 font-serif text-headline-xl font-medium text-ink">Find something worth reading.</h1>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 max-w-3xl">
            <label htmlFor="explore-search" className="sr-only">
              Search stories
            </label>
            <div className="relative">
              <Search size={20} className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input
                id="explore-search"
                type="search"
                value={input}
                onChange={(e) => onSearchInput(e.target.value)}
                placeholder="Search by title, writer, tag or keyword"
                autoComplete="off"
                className="h-14 w-full border-0 border-b-2 border-ink bg-transparent pr-10 pl-8 font-serif text-xl text-ink outline-none placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-none md:text-2xl [&::-webkit-search-cancel-button]:hidden"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => onSearchInput('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-0 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-ink-muted hover:text-ink"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <div className="sticky top-16 z-20 border-b border-rule bg-paper/95 backdrop-blur-md">
        <div className="container-page flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by topic" className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
            <FilterChip active={!topic} onClick={() => update('topic', null)}>
              All topics
            </FilterChip>
            {TOPICS.map((t) => (
              <FilterChip key={t.slug} active={topic === t.slug} onClick={() => update('topic', topic === t.slug ? null : t.slug)}>
                {t.name}
              </FilterChip>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span id="explore-sort-label" className="font-sans text-[0.8125rem] text-ink-muted">
              Sort by
            </span>
            <div className="inline-flex rounded-sm border border-control p-0.5" role="radiogroup" aria-labelledby="explore-sort-label">
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  role="radio"
                  aria-checked={sort === s.value}
                  onClick={() => update('sort', s.value === 'latest' ? null : s.value)}
                  className={cn(
                    'rounded-[1px] px-3 py-1.5 font-sans text-[0.8125rem] font-medium whitespace-nowrap transition-colors',
                    sort === s.value ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container-page pt-10">
        <div className="max-w-3xl">
          <ArticleFeed
            query={{ search: q || undefined, topic, sort }}
            header={(total, fetching) => (
              <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-sm text-ink-muted" aria-live="polite">
                <p>
                  <span className="font-semibold text-ink numerals">{total}</span> {total === 1 ? 'story' : 'stories'}
                  {q && (
                    <>
                      {' '}matching “<span className="text-ink">{q}</span>”
                    </>
                  )}
                  {topicName && <> in {topicName}</>}
                </p>
                {fetching && <Spinner size={14} />}
                {hasFilters && (
                  <button type="button" onClick={clearAll} className="font-medium text-ink underline decoration-accent-text underline-offset-4 hover:text-accent-text">
                    Clear filters
                  </button>
                )}
              </div>
            )}
            empty={{
              title: q ? `No stories match “${q}”` : 'No stories here yet',
              body: q
                ? `Try a broader word${topicName ? `, or search all topics instead of ${topicName}` : ', or browse a topic instead'}.`
                : 'Nothing has been published in this topic yet. Check back soon, or write the first story.',
              action: (
                <Button variant="secondary" onClick={clearAll}>
                  Clear search and filters
                </Button>
              ),
            }}
          />
        </div>
      </div>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-3.5 py-1.5 font-sans text-[0.8125rem] font-medium transition-colors',
        active ? 'border-ink bg-accent text-accent-ink' : 'border-control text-ink-muted hover:border-ink hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}
