import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { TagChip } from '@/components/ui/Badge';
import { QueryError } from '@/components/ui/QueryError';
import { SectionMasthead } from '@/components/ui/SectionMasthead';
import { Skeleton } from '@/components/ui/Skeleton';
import { TOPICS } from '@/content/topics';
import { usePopularTags } from '@/features/articles/hooks';
import { services } from '@/services';

/** Index of all topics (with live story counts and latest headline) and all tags. */
export default function TopicsPage() {
  const tags = usePopularTags(60);
  const counts = useQuery({
    queryKey: ['articles', 'topic-overview'],
    queryFn: async () =>
      Promise.all(
        TOPICS.map(async (t) => {
          const page = await services.articles.list({ topic: t.slug, sort: 'latest', limit: 1 });
          return { slug: t.slug, total: page.total, latest: page.items[0] ?? null };
        }),
      ),
  });

  return (
    <>
      <title>Topics & tags · INK & SOUL</title>
      <header className="container-page border-b border-rule pt-12 pb-10 md:pt-16">
        <p className="eyebrow text-ink-muted">Topics & tags</p>
        <h1 className="mt-4 max-w-3xl font-serif text-headline-xl font-medium text-ink">Every story has a desk. Start with the one you care about.</h1>
      </header>

      <div className="container-page space-y-20 pt-12">
        <section aria-labelledby="topics-list">
          <SectionMasthead id="topics-list" label="Topics" />
          {counts.isError ? (
            <QueryError error={counts.error} onRetry={() => counts.refetch()} />
          ) : (
            <ul className="divide-y divide-rule border-y border-rule">
              {TOPICS.map((t, i) => {
                const info = counts.data?.find((c) => c.slug === t.slug);
                return (
                  <li key={t.slug}>
                    <Link to={`/topics/${t.slug}`} className="group grid gap-3 py-7 md:grid-cols-12 md:items-baseline md:gap-8">
                      <span className="font-sans text-xs text-ink-faint numerals md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                      <span className="md:col-span-4">
                        <span className="block font-serif text-headline-l font-medium text-ink transition-colors group-hover:text-accent-text">{t.name}</span>
                        <span className="mt-1 block font-sans text-sm text-ink-muted">
                          {info ? `${info.total} ${info.total === 1 ? 'story' : 'stories'}` : <Skeleton className="inline-block h-3 w-16" />}
                        </span>
                      </span>
                      <span className="font-sans text-[0.9375rem] leading-relaxed text-ink-muted md:col-span-4">{t.description}</span>
                      <span className="md:col-span-3">
                        {info?.latest ? (
                          <>
                            <span className="eyebrow block text-ink-faint">Latest</span>
                            <span className="mt-1.5 block font-serif text-[1.02rem] leading-snug text-ink">{info.latest.title}</span>
                          </>
                        ) : !info ? (
                          <Skeleton className="h-10 w-full" />
                        ) : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="tags-list">
          <SectionMasthead id="tags-list" label="All tags" />
          {tags.isError ? (
            <QueryError error={tags.error} onRetry={() => tags.refetch()} />
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {tags.isLoading
                ? Array.from({ length: 16 }, (_, i) => <Skeleton key={i} className="h-8 w-24 rounded-full" />)
                : tags.data?.map(({ tag, count }) => <TagChip key={tag} tag={tag} count={count} />)}
            </div>
          )}
          <Link to="/explore" className="mt-10 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-ink hover:text-accent-text">
            Or search everything on Explore <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}
