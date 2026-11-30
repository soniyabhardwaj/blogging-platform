import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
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
      <title>INK & SOUL: Considered writing, beautifully read</title>
      <Hero />
      <TopicStrip />
      <div className="container-page space-y-20 pt-14 md:space-y-28 md:pt-20">
        <FeaturedSection />
        <TrendingSection />
        <LatestSection />
        <WritingCommunity />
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
            INK & SOUL is a home for considered essays on technology, design, work and culture, from people who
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
  const latest = useLatest(7);
  const featured = useFeatured();
  // Don't repeat the editor's pick directly below it.
  const items = latest.data?.items.filter((a) => a.id !== featured.data?.id).slice(0, 6) ?? [];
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
            {items.map((a) => <StoryRow key={a.id} article={a} />)}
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
          <MostDiscussed />
          <PopularTags />
        </div>
      </aside>
    </div>
  );
}

function MostDiscussed() {
  const { data, isLoading } = useQuery({
    queryKey: qk.articles.list({ sort: 'discussed', limit: 4 }),
    queryFn: () => services.articles.list({ sort: 'discussed', limit: 4 }),
  });
  return (
    <section aria-labelledby="discussed-heading">
      <SectionMasthead id="discussed-heading" label="Most discussed" link={{ to: '/explore?sort=discussed', label: 'More' }} className="mb-2" />
      <ol>
        {isLoading
          ? Array.from({ length: 3 }, (_, i) => (
              <li key={i} className="border-b border-rule py-4" aria-hidden="true">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="mt-2 h-3 w-32" />
              </li>
            ))
          : data?.items.map((a) => (
              <li key={a.id} className="border-b border-rule py-4 last:border-0">
                <Link to={`/stories/${a.slug}#comments`} className="group block">
                  <span className="block font-serif text-[1.08rem] leading-snug font-medium text-ink transition-colors group-hover:text-accent">
                    {a.title}
                  </span>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 font-sans text-[0.8125rem] text-ink-muted">
                    <MessageCircle size={13} aria-hidden="true" />
                    {a.commentsCount} {a.commentsCount === 1 ? 'response' : 'responses'} · {a.author.name}
                  </span>
                </Link>
              </li>
            ))}
      </ol>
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
/**
 * The writing community: real writers from the database, with live follower
 * counts, presented as a masthead of contributors rather than a card grid.
 */
function WritingCommunity() {
  const { status } = useAuth();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: qk.profiles.writers(6),
    queryFn: () => services.profiles.listWriters(6),
  });

  return (
    <section aria-labelledby="community-heading" className="grid overflow-hidden rounded-sm lg:grid-cols-12">
      <div className="flex flex-col justify-between bg-sand-soft p-8 md:p-12 lg:col-span-5">
        <div>
          <p className="eyebrow text-ink-muted">No. 04 · The writing community</p>
          <h2 id="community-heading" className="mt-5 font-serif text-headline-xl font-medium text-ink">
            A publication made by the people who <em className="font-normal text-accent">write</em> for it.
          </h2>
          <p className="mt-5 max-w-md font-sans text-[0.9688rem] leading-relaxed text-ink-muted">
            Engineers, founders, type designers and critics, each writing about the thing they know best. No editorial calendar,
            no word quotas: publish when you have something worth saying.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to={status === 'authenticated' ? '/write' : '/signup'}>
              {status === 'authenticated' ? 'Write a story' : 'Join as a writer'} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="border border-rule bg-paper-raised lg:col-span-7 lg:border-l-0">
        {isError ? (
          <QueryError error={error} onRetry={() => refetch()} title="Writers didn’t load" />
        ) : (
          <ul className="grid sm:grid-cols-2">
            {(isLoading ? Array.from({ length: 6 }, () => null) : (data ?? [])).map((w, i) => (
              <li key={w?.id ?? i} className="flex gap-4 border-b border-rule p-6 sm:odd:border-r">
                {w ? (
                  <>
                    <Link to={`/writers/${w.username}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
                      <Avatar name={w.name} src={w.avatarUrl} size="lg" alt="" className="grayscale transition-[filter] duration-300 hover:grayscale-0" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link to={`/writers/${w.username}`} className="font-serif text-[1.2rem] leading-tight font-medium text-ink hover:text-accent">
                        {w.name}
                      </Link>
                      <p className="mt-1 line-clamp-2 font-sans text-[0.8125rem] leading-snug text-ink-muted">{w.headline}</p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="font-sans text-xs text-ink-faint numerals">
                          {formatCount(w.followersCount)} {w.followersCount === 1 ? 'follower' : 'followers'}
                        </span>
                        <FollowButton profile={w} className="h-7 min-w-0 px-2.5 text-xs" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 gap-4" aria-hidden="true">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="mt-2 h-3 w-full" />
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function TopicsIndex() {
  return (
    <section aria-labelledby="topics-heading">
      <SectionMasthead id="topics-heading" number="05" label="Read by topic" title="Six desks, one standard: is it worth your attention?" />
      <ul className="grid border-t border-l border-rule sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t, i) => (
          <li key={t.slug} className="border-r border-b border-rule">
            <Link to={`/topics/${t.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-sage-soft md:p-8">
              <span className="font-sans text-xs text-ink-faint numerals transition-colors group-hover:text-success">{String(i + 1).padStart(2, '0')}</span>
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
    <section aria-labelledby="newsletter-heading" className="mt-24 -mb-24 bg-accent text-accent-ink md:mt-32">
      <div className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow text-accent-ink/85">The Sunday Letter</p>
          <h2 id="newsletter-heading" className="mt-4 font-serif text-headline-xl font-medium">
            Five stories worth your Sunday, chosen by our editors.
          </h2>
          <p className="mt-4 max-w-lg font-sans text-[1.02rem] leading-relaxed text-accent-ink/90">
            One letter a week, written by people. No tracking pixels and no growth hacks.
          </p>
        </div>
        <div className="lg:col-span-5">
          <NewsletterForm tone="inverse" />
        </div>
      </div>
    </section>
  );
}
