import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { TagChip } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QueryError } from '@/components/ui/QueryError';
import { SectionMasthead } from '@/components/ui/SectionMasthead';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { TOPICS } from '@/content/topics';
import { useAuth } from '@/features/auth/auth-context';
import { useFeatured, useLatest, usePopularTags, useTrending } from '@/features/articles/hooks';
import { LeadStory, NumberedStory, StoryRow, StoryRowSkeleton } from '@/features/articles/StoryCards';
import { FollowButton } from '@/features/interactions/FollowButton';
import { NewsletterForm } from '@/features/newsletter/NewsletterForm';
import { format } from 'date-fns';
import { qk } from '@/lib/queryKeys';
import { formatCount } from '@/lib/text';
import { services } from '@/services';

export default function HomePage() {
  return (
    <>
      <title>INKSPACE: Considered writing, beautifully read</title>
      <Hero />
      <TopicStrip />
      <div className="container-page space-y-20 pt-14 md:space-y-28 md:pt-20">
        <FeaturedSection />
        <TrendingSection />
        <LatestSection />
        <TopicsIndex />
      </div>
      <NewsletterBand />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Hero() {
  const { status } = useAuth();
  const latest = useLatest(3);
  const today = format(new Date(), 'EEEE, MMMM d, yyyy');

  return (
    <section aria-labelledby="hero-title" className="border-b border-rule">
      <div className="container-page grid gap-12 pt-10 pb-14 md:pt-16 md:pb-20 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-ink-muted">
            <span>{today}</span>
            <span className="h-px w-8 bg-rule-strong" aria-hidden="true" />
            <span>The weekend edition</span>
          </p>
          <h1 id="hero-title" className="mt-6 font-serif text-display font-medium text-ink">
            Writing worth <em className="font-normal text-accent">slowing down</em> for.
          </h1>
          <p className="mt-6 max-w-xl font-serif text-standfirst text-ink-muted">
            INKSPACE is a home for considered essays on technology, design, work and culture, from people who
            take the time to think before they publish.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/explore">
                Start reading <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to={status === 'authenticated' ? '/write' : '/signup'}>Publish your first story</Link>
            </Button>
          </div>
        </div>

        <aside aria-labelledby="in-this-edition" className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-10">
          <h2 id="in-this-edition" className="eyebrow border-b-2 border-ink pb-3 text-ink">
            In this edition
          </h2>
          {latest.isError ? (
            <QueryError compact error={latest.error} onRetry={() => latest.refetch()} />
          ) : (
            <ol className="divide-y divide-rule">
              {(latest.data?.items ?? Array.from({ length: 3 }, () => null)).map((a, i) => (
                <li key={a?.id ?? i} className="py-4">
                  {a ? (
                    <Link to={`/stories/${a.slug}`} className="group flex gap-4">
                      <span className="font-serif text-xl text-ink-faint numerals" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block font-serif text-[1.1rem] leading-snug font-medium text-ink transition-colors group-hover:text-accent">
                          {a.title}
                        </span>
                        <span className="mt-1 block font-sans text-[0.8125rem] text-ink-muted">
                          {a.author.name} · {a.readingMinutes} min
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <div className="flex gap-4" aria-hidden="true">
                      <Skeleton className="h-5 w-3" />
                      <div className="flex-1">
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="mt-2 h-3 w-32" />
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function TopicStrip() {
  return (
    <nav aria-label="Topics" className="border-b border-rule">
      <div className="container-page">
        <ul className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto py-3">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <Link
                to={`/topics/${t.slug}`}
                className="block rounded-sm px-3 py-1.5 font-sans text-sm whitespace-nowrap text-ink-muted transition-colors hover:bg-ink/[0.05] hover:text-ink"
              >
                {t.name}
              </Link>
            </li>
          ))}
          <li className="ml-auto pl-4">
            <Link to="/topics" className="inline-flex items-center gap-1 rounded-sm px-3 py-1.5 font-sans text-sm font-medium whitespace-nowrap text-ink hover:text-accent">
              All topics <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
function FeaturedSection() {
  const { data, isLoading, isError, error, refetch } = useFeatured();
  return (
    <section aria-labelledby="featured-heading">
      <SectionMasthead id="featured-heading" number="01" label="Editor’s pick" />
      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10" aria-busy="true">
          <Skeleton className="aspect-[4/3] lg:col-span-7" />
          <div className="flex flex-col justify-center lg:col-span-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-5 h-10 w-full" />
            <Skeleton className="mt-3 h-10 w-3/4" />
            <SkeletonText lines={3} className="mt-6" />
          </div>
        </div>
      ) : (
        <LeadStory article={data} />
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
function TrendingSection() {
  const { data, isLoading, isError, error, refetch } = useTrending(6);
  return (
    <section aria-labelledby="trending-heading">
      <SectionMasthead
        id="trending-heading"
        number="02"
        label="Trending this week"
        link={{ to: '/explore?sort=popular', label: 'Most popular' }}
      />
      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="flex gap-5 border-t border-rule py-5" aria-hidden="true">
                  <Skeleton className="h-10 w-10" />
                  <div className="flex-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="mt-3 h-5 w-full" />
                    <Skeleton className="mt-2 h-3 w-40" />
                  </div>
                </div>
              ))
            : data?.map((a, i) => <NumberedStory key={a.id} article={a} index={i} />)}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
function LatestSection() {
  const latest = useLatest(6);
  return (
    <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
      <section aria-labelledby="latest-heading" className="lg:col-span-8">
        <SectionMasthead id="latest-heading" number="03" label="Latest stories" link={{ to: '/explore', label: 'All stories' }} />
        {latest.isError ? (
          <QueryError error={latest.error} onRetry={() => latest.refetch()} />
        ) : latest.isLoading ? (
          Array.from({ length: 4 }, (_, i) => <StoryRowSkeleton key={i} />)
        ) : (
          <>
            {latest.data?.items.map((a) => <StoryRow key={a.id} article={a} />)}
            <div className="pt-8">
              <Button asChild variant="secondary">
                <Link to="/explore">
                  Explore all {latest.data?.total} stories <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </section>

      <aside className="space-y-14 lg:col-span-4">
        <div className="lg:sticky lg:top-24 lg:space-y-14">
          <WritersToFollow />
          <PopularTags />
        </div>
      </aside>
    </div>
  );
}

function WritersToFollow() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: qk.profiles.writers(5),
    queryFn: () => services.profiles.listWriters(5),
  });
  return (
    <section aria-labelledby="writers-heading">
      <SectionMasthead id="writers-heading" label="Writers to follow" className="mb-4" />
      {isError ? (
        <QueryError compact error={error} onRetry={() => refetch()} />
      ) : (
        <ul className="divide-y divide-rule">
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => (
                <li key={i} className="flex items-center gap-3 py-3.5" aria-hidden="true">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-2 h-3 w-40" />
                  </div>
                </li>
              ))
            : data?.map((w) => (
                <li key={w.id} className="flex items-center gap-3 py-3.5">
                  <Link to={`/writers/${w.username}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                    <Avatar name={w.name} src={w.avatarUrl} size="md" alt="" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/writers/${w.username}`} className="block truncate font-sans text-sm font-semibold text-ink hover:text-accent">
                      {w.name}
                    </Link>
                    <p className="truncate font-sans text-[0.8125rem] text-ink-muted">
                      {w.headline || `${formatCount(w.followersCount)} followers`}
                    </p>
                  </div>
                  <FollowButton profile={w} className="min-w-0 px-2.5" />
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}

function PopularTags() {
  const { data, isLoading } = usePopularTags(14);
  return (
    <section aria-labelledby="tags-heading">
      <SectionMasthead id="tags-heading" label="Popular tags" link={{ to: '/topics', label: 'All' }} className="mb-5" />
      <div className="flex flex-wrap gap-2">
        {isLoading
          ? Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-7 w-20 rounded-full" />)
          : data?.map(({ tag }) => <TagChip key={tag} tag={tag} />)}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function TopicsIndex() {
  return (
    <section aria-labelledby="topics-heading">
      <SectionMasthead id="topics-heading" number="04" label="Read by topic" title="Six desks, one standard: is it worth your attention?" />
      <ul className="grid border-t border-l border-rule sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t, i) => (
          <li key={t.slug} className="border-r border-b border-rule">
            <Link to={`/topics/${t.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-paper-raised md:p-8">
              <span className="font-sans text-xs text-ink-faint numerals">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-6 font-serif text-headline-m font-medium text-ink transition-colors group-hover:text-accent">{t.name}</span>
              <span className="mt-2 font-sans text-sm leading-relaxed text-ink-muted">{t.description}</span>
              <span className="mt-6 inline-flex items-center gap-1.5 font-sans text-[0.8125rem] font-medium text-ink">
                Read {t.name} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function NewsletterBand() {
  return (
    <section aria-labelledby="newsletter-heading" className="mt-24 -mb-24 bg-ink text-paper md:mt-32">
      <div className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow text-paper/60">The Sunday Letter</p>
          <h2 id="newsletter-heading" className="mt-4 font-serif text-headline-xl font-medium">
            Five stories worth your Sunday, chosen by our editors.
          </h2>
          <p className="mt-4 max-w-lg font-serif text-lg text-paper/70">
            One email a week. No tracking pixels, no growth hacks, and an unsubscribe link that works on the first click.
          </p>
        </div>
        <div className="lg:col-span-5">
          <NewsletterForm tone="inverse" />
        </div>
      </div>
    </section>
  );
}
