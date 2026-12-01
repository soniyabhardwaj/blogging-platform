import { FileWarning, PenLine } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge, TagChip, TopicLabel } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CoverImage } from '@/components/ui/CoverImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { getTopic } from '@/content/topics';
import { ArticleBody } from '@/features/articles/ArticleBody';
import { useArticle, useRelated } from '@/features/articles/hooks';
import { ReadingProgress } from '@/features/articles/ReadingProgress';
import { StoryTile } from '@/features/articles/StoryCards';
import { useAuth } from '@/features/auth/auth-context';
import { CommentSection } from '@/features/comments/CommentSection';
import { BookmarkButton, CommentsJump, LikeButton, ShareMenu } from '@/features/interactions/ArticleActions';
import { FollowButton } from '@/features/interactions/FollowButton';
import { formatLongDate } from '@/lib/date';
import { formatCount } from '@/lib/text';
import { services } from '@/services';
import type { ArticleWithAuthor } from '@/types/domain';

export default function ArticlePage() {
  const { slug } = useParams();
  const { data: article, isLoading, isError, error, refetch } = useArticle(slug);

  if (isLoading) return <ArticleSkeleton />;
  if (isError) {
    return (
      <div className="container-page py-16">
        <QueryError error={error} onRetry={() => refetch()} title="This story didn’t load" />
      </div>
    );
  }
  if (!article) {
    return (
      <div className="container-page py-16">
        <title>Story not found · INK & SOUL</title>
        <EmptyState
          icon={<FileWarning size={20} />}
          eyebrow="Story not found"
          title="This story isn’t available"
          body="It may have been unpublished or deleted by its writer, or the link may be mistyped."
          action={
            <Button asChild>
              <Link to="/explore">Explore other stories</Link>
            </Button>
          }
        />
      </div>
    );
  }
  return <ArticleView article={article} />;
}

function ArticleView({ article }: { article: ArticleWithAuthor }) {
  const { session } = useAuth();
  const articleRef = useRef<HTMLElement>(null);
  const isOwner = session?.userId === article.authorId;
  const isDraft = article.status === 'draft';
  const related = useRelated(article.id, 3);
  const date = article.publishedAt ?? article.updatedAt;

  useEffect(() => {
    if (!isDraft) void services.articles.recordView(article.id).catch(() => undefined);
  }, [article.id, isDraft]);

  const actions = (
    <div className="flex items-center justify-between border-y border-rule py-1.5">
      <div className="-ml-2.5 flex items-center">
        {!isDraft && <LikeButton article={article} />}
        {!isDraft && <CommentsJump count={article.commentsCount} />}
      </div>
      <div className="-mr-2.5 flex items-center">
        {isOwner && (
          <Button asChild variant="ghost" size="sm">
            <Link to={`/write/${article.id}`}>
              <PenLine size={15} aria-hidden="true" /> Edit
            </Link>
          </Button>
        )}
        {!isDraft && <BookmarkButton articleId={article.id} />}
        {!isDraft && <ShareMenu title={article.title} />}
      </div>
    </div>
  );

  return (
    <>
      <title>{`${article.seoTitle || article.title} · INK & SOUL`}</title>
      <meta name="description" content={article.seoDescription || article.subtitle || article.excerpt} />
      <meta property="og:title" content={article.seoTitle || article.title} />
      <meta property="og:description" content={article.seoDescription || article.subtitle} />
      {article.coverUrl?.startsWith('http') && <meta property="og:image" content={article.coverUrl} />}
      <ReadingProgress target={articleRef} />

      {isDraft && (
        <div className="border-b border-rule bg-marker/50">
          <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3 font-sans text-sm text-ink">
            <p className="flex items-center gap-3">
              <StatusBadge status="draft" /> Only you can see this draft.
            </p>
            <Button asChild size="sm">
              <Link to={`/write/${article.id}`}>Continue editing</Link>
            </Button>
          </div>
        </div>
      )}

      <article ref={articleRef} aria-labelledby="story-title">
        <header className="container-page pt-10 md:pt-16">
          <div className="mx-auto max-w-[46rem]">
            <TopicLabel topic={article.topic} />
            <h1 id="story-title" className="mt-5 font-serif text-headline-xl font-medium text-ink">
              {article.title}
            </h1>
            {article.subtitle && <p className="mt-5 font-serif text-standfirst text-ink-muted italic">{article.subtitle}</p>}

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link to={`/writers/${article.author.username}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                <Avatar name={article.author.name} src={article.author.avatarUrl} size="md" alt="" />
              </Link>
              <div className="min-w-0 flex-1 font-sans">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Link to={`/writers/${article.author.username}`} className="text-[0.9375rem] font-semibold text-ink hover:text-accent-text">
                    {article.author.name}
                  </Link>
                  <FollowButton profile={article.author} size="sm" className="h-7 min-w-0 px-2.5 text-xs" />
                </div>
                <p className="mt-0.5 text-[0.8125rem] text-ink-muted">
                  <time dateTime={date}>{formatLongDate(date)}</time> · {article.readingMinutes} min read
                  {!isDraft && <> · {formatCount(article.viewsCount)} reads</>}
                </p>
              </div>
            </div>
            <div className="mt-7">{actions}</div>
          </div>
        </header>

        {article.coverUrl && (
          <figure className="container-page mt-10 md:mt-12">
            <CoverImage
              src={article.coverUrl}
              alt={article.coverAlt}
              ratio={16 / 9}
              widths={[640, 1024, 1600]}
              sizes="(min-width: 1240px) 1176px, 100vw"
              priority
              fallbackLabel={getTopic(article.topic)?.name}
            />
            {article.coverAlt && <figcaption className="mt-3 font-sans text-[0.8125rem] text-ink-muted">{article.coverAlt}</figcaption>}
          </figure>
        )}

        <div className="container-page mt-10 md:mt-14">
          <div className="mx-auto max-w-[46rem]">
            <ArticleBody html={article.content} />

            {article.tags.length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
                {article.tags.map((t) => (
                  <li key={t}>
                    <TagChip tag={t} />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10">{actions}</div>
          </div>
        </div>
      </article>

      <div className="container-page mt-16">
        <div className="mx-auto max-w-[46rem] space-y-16">
          <AuthorCard article={article} />
          {!isDraft && <CommentSection articleId={article.id} articleAuthorId={article.authorId} />}
        </div>
      </div>

      {!isDraft && related.data && related.data.length > 0 && (
        <section aria-labelledby="related-heading" className="container-page mt-24">
          <h2 id="related-heading" className="eyebrow mb-8 inline-block bg-accent px-3 py-1.5 text-accent-ink">
            More to read
          </h2>
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.data.map((a) => (
              <StoryTile key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function AuthorCard({ article }: { article: ArticleWithAuthor }) {
  const { author } = article;
  return (
    <aside aria-label="About the writer" className="flex flex-col gap-5 border-l-[6px] border-accent bg-accent-soft p-6 sm:flex-row sm:items-start md:p-8">
      <Avatar name={author.name} src={author.avatarUrl} size="lg" alt="" />
      <div className="min-w-0 flex-1">
        <p className="eyebrow text-ink-muted">Written by</p>
        <Link to={`/writers/${author.username}`} className="mt-1.5 block font-serif text-2xl font-medium text-ink hover:text-accent-text">
          {author.name}
        </Link>
        {author.headline && <p className="mt-1 font-sans text-sm text-ink-muted">{author.headline}</p>}
        {author.bio && <p className="mt-3 font-sans text-[0.9375rem] leading-relaxed text-ink">{author.bio}</p>}
        <p className="mt-3 font-sans text-[0.8125rem] text-ink-muted">{formatCount(author.followersCount)} followers</p>
      </div>
      <FollowButton profile={author} />
    </aside>
  );
}

function ArticleSkeleton() {
  return (
    <div className="container-page pt-10 md:pt-16" aria-busy="true" aria-label="Loading story">
      <div className="mx-auto max-w-[46rem]">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-6 h-12 w-full" />
        <Skeleton className="mt-3 h-12 w-4/5" />
        <SkeletonText lines={2} className="mt-6" />
        <div className="mt-8 flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <Skeleton className="mt-12 aspect-[16/9] w-full" />
      <div className="mx-auto mt-12 max-w-[46rem]">
        <SkeletonText lines={6} />
      </div>
    </div>
  );
}
