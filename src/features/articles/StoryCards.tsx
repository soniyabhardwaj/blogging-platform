/**
 * Five story presentations, each for a specific context (see ARCHITECTURE §5.8).
 * Varying the card by context keeps pages from looking like a repeated grid.
 */
import { Heart, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import { TopicLabel } from '@/components/ui/Badge';
import { CoverImage } from '@/components/ui/CoverImage';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { getTopic } from '@/content/topics';
import { cn } from '@/lib/cn';
import { formatCount } from '@/lib/text';
import type { ArticleSummary } from '@/types/domain';
import { Byline } from './Byline';

const storyHref = (a: ArticleSummary) => `/stories/${a.slug}`;

/* ------------------------------------------------------------------ */
/* LeadStory: large image + big serif headline (home feature)          */
/* ------------------------------------------------------------------ */
export function LeadStory({ article }: { article: ArticleSummary }) {
  return (
    <article className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <Link to={storyHref(article)} className="group block lg:col-span-7" tabIndex={-1} aria-hidden="true">
        <CoverImage
          src={article.coverUrl}
          alt=""
          ratio={4 / 3}
          widths={[640, 960, 1400]}
          sizes="(min-width: 1024px) 58vw, 100vw"
          priority
          imgClassName="group-hover:scale-[1.015]"
          fallbackLabel={getTopic(article.topic)?.name}
        />
      </Link>
      <div className="flex flex-col justify-center lg:col-span-5">
        <TopicLabel topic={article.topic} />
        <h2 className="mt-4 font-serif text-headline-xl font-medium text-ink">
          <Link to={storyHref(article)} className="story-link">
            {article.title}
          </Link>
        </h2>
        <p className="mt-4 font-serif text-standfirst text-ink-muted italic">{article.subtitle}</p>
        <Byline article={article} size="md" className="mt-6" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* NumberedStory: oversized numeral, no image (trending)               */
/* ------------------------------------------------------------------ */
export function NumberedStory({ article, index }: { article: ArticleSummary; index: number }) {
  return (
    <article className="group flex gap-5 border-t border-rule py-5">
      <span className="w-10 shrink-0 font-serif text-[2.6rem] leading-none font-light text-ink-faint numerals transition-colors group-hover:text-accent-text" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <TopicLabel topic={article.topic} className="text-ink-muted" />
        <h3 className="mt-2 font-serif text-headline-s font-semibold text-ink">
          <Link to={storyHref(article)} className="story-link">
            {article.title}
          </Link>
        </h3>
        <Byline article={article} showAvatar={false} className="mt-2" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* StoryRow: text left, thumbnail right (feeds, search results)        */
/* ------------------------------------------------------------------ */
export function StoryRow({ article, showTopic = true }: { article: ArticleSummary; showTopic?: boolean }) {
  return (
    <article className="group grid grid-cols-[1fr_6.5rem] gap-5 border-b border-rule py-7 first:pt-0 sm:grid-cols-[1fr_11rem] sm:gap-8 md:grid-cols-[1fr_13rem]">
      <div className="min-w-0">
        <Byline article={article} />
        <h3 className="mt-3 font-serif text-headline-m font-medium text-ink">
          <Link to={storyHref(article)} className="story-link">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 font-sans text-[0.9375rem] leading-relaxed text-ink-muted max-sm:hidden">
          {article.subtitle || article.excerpt}
        </p>
        <div className="mt-4 flex items-center gap-4 font-sans text-[0.8125rem] text-ink-muted">
          {showTopic && <TopicLabel topic={article.topic} className="text-ink-muted hover:text-accent-text" />}
          <span className="inline-flex items-center gap-1" aria-label={`${article.likesCount} likes`}>
            <Heart size={14} strokeWidth={1.75} aria-hidden="true" /> {formatCount(article.likesCount)}
          </span>
          <span className="inline-flex items-center gap-1" aria-label={`${article.commentsCount} comments`}>
            <MessageCircle size={14} strokeWidth={1.75} aria-hidden="true" /> {formatCount(article.commentsCount)}
          </span>
        </div>
      </div>
      <Link to={storyHref(article)} tabIndex={-1} aria-hidden="true" className="block self-start">
        <CoverImage
          src={article.coverUrl}
          alt=""
          ratio={4 / 3}
          widths={[240, 420]}
          sizes="(min-width: 768px) 13rem, 7rem"
          fallbackLabel={getTopic(article.topic)?.name}
        />
      </Link>
    </article>
  );
}

export function StoryRowSkeleton() {
  return (
    <div className="grid grid-cols-[1fr_6.5rem] gap-5 border-b border-rule py-7 sm:grid-cols-[1fr_11rem] sm:gap-8 md:grid-cols-[1fr_13rem]" aria-hidden="true">
      <div>
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="mt-4 h-6 w-11/12" />
        <Skeleton className="mt-2 h-6 w-2/3" />
        <SkeletonText lines={2} className="mt-4 max-sm:hidden" />
      </div>
      <Skeleton className="aspect-[4/3] w-full" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* StoryBrief: eyebrow + headline + author (related, sidebars)         */
/* ------------------------------------------------------------------ */
export function StoryBrief({ article, className }: { article: ArticleSummary; className?: string }) {
  return (
    <article className={cn('border-t border-rule pt-4', className)}>
      <TopicLabel topic={article.topic} className="text-ink-muted hover:text-accent-text" />
      <h3 className="mt-2 font-serif text-headline-s font-semibold text-ink">
        <Link to={storyHref(article)} className="story-link">
          {article.title}
        </Link>
      </h3>
      <p className="mt-2 font-sans text-[0.8125rem] text-ink-muted">
        {article.author.name} · {article.readingMinutes} min read
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* StoryTile: image above text (topic grids, related)                  */
/* ------------------------------------------------------------------ */
export function StoryTile({ article, showTopic = true }: { article: ArticleSummary; showTopic?: boolean }) {
  return (
    <article className="group">
      <Link to={storyHref(article)} tabIndex={-1} aria-hidden="true" className="block">
        <CoverImage
          src={article.coverUrl}
          alt=""
          ratio={3 / 2}
          widths={[400, 640, 900]}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          imgClassName="group-hover:scale-[1.02]"
          fallbackLabel={getTopic(article.topic)?.name}
        />
      </Link>
      <div className="mt-4">
        {showTopic && <TopicLabel topic={article.topic} />}
        <h3 className="mt-2 font-serif text-headline-m font-medium text-ink">
          <Link to={storyHref(article)} className="story-link">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{article.subtitle || article.excerpt}</p>
        <Byline article={article} className="mt-4" />
      </div>
    </article>
  );
}

export function StoryTileSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="aspect-[3/2] w-full" />
      <Skeleton className="mt-4 h-3 w-20" />
      <Skeleton className="mt-3 h-6 w-11/12" />
      <SkeletonText lines={2} className="mt-3" />
    </div>
  );
}
