import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { TagChip, TopicLabel } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CoverImage } from '@/components/ui/CoverImage';
import { QueryError } from '@/components/ui/QueryError';
import { SectionMasthead } from '@/components/ui/SectionMasthead';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { getTopic, TOPICS } from '@/content/topics';
import { useAuth } from '@/features/auth/auth-context';
import { useFeatured, useLatest, usePopularTags, useTrending } from '@/features/articles/hooks';
import { Byline } from '@/features/articles/Byline';
import { NumberedStory, StoryRow, StoryRowSkeleton } from '@/features/articles/StoryCards';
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
/**
 * The masthead: dateline, the publication's one-line statement, then the front
 * page proper: a lead story on a solid peach block beside the edition's index.
 */
function Hero() {
  const { status } = useAuth();
  const today = format(new Date(), 'EEEE, MMMM d, yyyy');

  return (
    <section aria-labelledby="hero-title" className="border-b-2 border-ink">
      <div className="container-page">
        <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-rule py-3 font-mono text-[0.6875rem] tracking-[0.12em] text-ink-muted uppercase">
          <span>{today}</span>
          <span>The weekend edition</span>
          <span className="hidden sm:inline">Independent · Reader-supported</span>
        </p>

        <div className="grid gap-8 py-10 md:py-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h1 id="hero-title" className="font-serif text-display font-medium text-ink lg:col-span-8">
            Writing worth{' '}
            <span className="bg-accent px-[0.1em] text-accent-ink [box-decoration-break:clone]">slowing down</span> for.
          </h1>
          <div className="lg:col-span-4">
            <p className="font-serif text-standfirst text-ink-muted">
              Considered essays on technology, design, work and culture, from people who think before they publish.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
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
        </div>
      </div>

      <div className="container-page">
        <div className="grid border-t border-ink lg:grid-cols-12">
          <LeadPanel />
          <InThisEdition />
        </div>
      </div>
    </section>
  );
}

function LeadPanel() {
  const { data, isLoading, isError, error, refetch } = useFeatured();
  return (
    <div className="min-w-0 overflow-hidden bg-accent text-accent-ink lg:col-span-8">
      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid md:grid-cols-2" aria-busy="true">
          <div className="p-6 md:p-10">
            <Skeleton className="h-3 w-24 bg-ink/10" />
            <Skeleton className="mt-6 h-10 w-full bg-ink/10" />
            <Skeleton className="mt-3 h-10 w-3/4 bg-ink/10" />
            <SkeletonText lines={3} className="mt-6" />
          </div>
          <Skeleton className="min-h-72 bg-ink/10" />
        </div>
      ) : (
        <article className="grid md:grid-cols-2">
          <div className="flex flex-col justify-between gap-10 p-6 md:p-10">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="eyebrow">Editor’s pick</h2>
                <span className="h-px w-8 bg-accent-ink" aria-hidden="true" />
                <TopicLabel topic={data.topic} className="text-accent-ink hover:underline" />
              </div>
              <h2 className="mt-5 font-serif text-headline-xl font-medium">
                <Link to={`/stories/${data.slug}`} className="ink-link">
                  {data.title}
                </Link>
              </h2>
              <p className="mt-4 font-serif text-standfirst italic">{data.subtitle}</p>
            </div>
            <Byline article={data} size="md" className="text-accent-ink [&_a]:text-accent-ink" />
          </div>
          <Link to={`/stories/${data.slug}`} tabIndex={-1} aria-hidden="true" className="group relative block min-h-72 border-t border-accent-ink md:min-h-[30rem] md:border-t-0 md:border-l">
            <CoverImage
              src={data.coverUrl}
              alt=""
              ratio={4 / 5}
              widths={[480, 800, 1100]}
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              priority
              className="absolute inset-0 !aspect-auto"
              imgClassName="group-hover:scale-[1.015]"
              fallbackLabel={getTopic(data.topic)?.name}
            />
          </Link>
        </article>
      )}
    </div>
  );
}

function InThisEdition() {
  const latest = useLatest(5);
  return (
    <aside aria-labelledby="in-this-edition" className="py-6 lg:col-span-4 lg:py-8 lg:pl-8">
      <h2 id="in-this-edition" className="eyebrow border-b border-ink pb-3 text-ink">
        In this edition
      </h2>
      {latest.isError ? (
        <QueryError compact error={latest.error} onRetry={() => latest.refetch()} />
      ) : (
        <ol className="divide-y divide-rule">
          {(latest.data?.items ?? Array.from({ length: 4 }, () => null)).slice(0, 4).map((a, i) => (
            <li key={a?.id ?? i} className="py-4">
              {a ? (
                <Link to={`/stories/${a.slug}`} className="group flex gap-4">
                  <span className="font-mono text-sm text-accent-text numerals" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="block font-serif text-[1.1rem] leading-snug font-medium text-ink ink-link">{a.title}</span>
                    <span className="mt-1 block font-mono text-[0.72rem] tracking-wide text-ink-muted uppercase">
                      {a.author.name} · {a.readingMinutes} min
                    </span>
                  </span>
                </Link>
              ) : (
                <div className="flex gap-4" aria-hidden="true">
                  <Skeleton className="h-5 w-4" />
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
  );
}

/* ------------------------------------------------------------------ */
function TopicStrip() {
  return (
    <nav aria-label="Topics" className="border-b border-rule bg-paper-sunken">
      <div className="container-page">
        <ul className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto py-2.5">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <Link
                to={`/topics/${t.slug}`}
                className="block px-3 py-1.5 font-sans text-sm whitespace-nowrap text-ink-muted transition-colors hover:bg-accent hover:text-accent-ink"
              >
                {t.name}
              </Link>
            </li>
          ))}
          <li className="ml-auto pl-4">
            <Link to="/topics" className="inline-flex items-center gap-1 px-3 py-1.5 font-sans text-sm font-medium whitespace-nowrap text-ink hover:bg-accent hover:text-accent-ink">
              All topics <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
function TrendingSection() {
  const { data, isLoading, isError, error, refetch } = useTrending(6);
  return (
    <section aria-labelledby="trending-heading">
      <SectionMasthead
        id="trending-heading"
        number="01"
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
        <SectionMasthead id="latest-heading" number="02" label="Latest stories" link={{ to: '/explore', label: 'All stories' }} />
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
                  <span className="block font-serif text-[1.08rem] leading-snug font-medium text-ink transition-colors group-hover:text-accent-text">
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
    <section aria-labelledby="community-heading" className="grid border-2 border-ink lg:grid-cols-12">
      <div className="flex flex-col justify-between bg-accent p-8 text-accent-ink md:p-12 lg:col-span-5">
        <div>
          <p className="eyebrow text-ink">No. 03 · The writing community</p>
          <h2 id="community-heading" className="mt-5 font-serif text-headline-xl font-medium text-ink">
            A publication made by the people who <em className="font-normal underline decoration-accent-ink decoration-2 underline-offset-4">write</em> for it.
          </h2>
          <p className="mt-5 max-w-md font-sans text-[0.9688rem] leading-relaxed text-accent-ink">
            Engineers, founders, type designers and critics, each writing about the thing they know best. No editorial calendar,
            no word quotas: publish when you have something worth saying.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="solid">
            <Link to={status === 'authenticated' ? '/write' : '/signup'}>
              {status === 'authenticated' ? 'Write a story' : 'Join as a writer'} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="border-t-2 border-ink bg-paper-raised lg:col-span-7 lg:border-t-0 lg:border-l-2">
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
                      <Link to={`/writers/${w.username}`} className="font-serif text-[1.2rem] leading-tight font-medium text-ink hover:text-accent-text">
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
      <SectionMasthead id="topics-heading" number="04" label="Read by topic" title="Six desks, one standard: is it worth your attention?" />
      <ul className="border-t border-rule">
        {TOPICS.map((t, i) => (
          <li key={t.slug} className="border-b border-rule">
            <Link
              to={`/topics/${t.slug}`}
              className="group grid items-baseline gap-x-6 gap-y-1 py-5 transition-colors hover:bg-accent-soft sm:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:px-3"
            >
              <span className="font-mono text-xs text-ink-faint numerals">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-serif text-headline-m font-medium text-ink">{t.name}</span>
              <span className="font-sans text-sm leading-relaxed text-ink-muted">{t.description}</span>
              <ArrowRight size={16} className="hidden text-ink transition-transform group-hover:translate-x-1 sm:block" aria-hidden="true" />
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
