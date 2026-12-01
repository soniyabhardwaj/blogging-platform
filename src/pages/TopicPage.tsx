import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { NotFoundPage } from '@/components/feedback/ErrorPages';
import { TOPICS, getTopic } from '@/content/topics';
import { ArticleFeed } from '@/features/articles/ArticleFeed';
import { cn } from '@/lib/cn';
import type { ArticleSort } from '@/types/domain';

export default function TopicPage() {
  const { slug } = useParams();
  const topic = getTopic(slug);
  const [sort, setSort] = useState<ArticleSort>('latest');

  if (!topic) return <NotFoundPage />;
  const others = TOPICS.filter((t) => t.slug !== topic.slug);

  return (
    <>
      <title>{`${topic.name} · INK & SOUL`}</title>
      <meta name="description" content={topic.description} />
      <header className="border-b border-rule">
        <div className="container-page pt-12 pb-10 md:pt-16 md:pb-14">
          <Link to="/topics" className="eyebrow text-ink-muted hover:text-ink">
            Topic
          </Link>
          <h1 className="mt-4 font-serif text-display font-medium text-ink">{topic.name}</h1>
          <p className="mt-5 max-w-2xl font-serif text-standfirst text-ink-muted italic">{topic.description}</p>
          <nav aria-label="Other topics" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-sans text-sm">
            <span className="text-ink-faint">Also read:</span>
            {others.map((t) => (
              <Link key={t.slug} to={`/topics/${t.slug}`} className="text-ink-muted ink-link hover:text-ink">
                {t.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="container-page pt-10">
        <div className="mb-10 flex items-center justify-between border-t-2 border-ink pt-3">
          <h2 className="eyebrow text-ink">Stories in {topic.name}</h2>
          <div role="radiogroup" aria-label="Sort stories" className="flex gap-4 font-sans text-[0.8125rem]">
            {(['latest', 'popular'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={sort === s}
                onClick={() => setSort(s)}
                className={cn('font-medium capitalize transition-colors', sort === s ? 'text-ink underline decoration-accent-text decoration-2 underline-offset-[6px]' : 'text-ink-muted hover:text-ink')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <ArticleFeed
          layout="tiles"
          showTopic={false}
          query={{ topic: topic.slug, sort }}
          empty={{
            title: `No ${topic.name} stories yet`,
            body: 'Be the first to publish here. Every desk starts with one good story.',
            action: (
              <Button asChild>
                <Link to="/write">Write a {topic.name.toLowerCase()} story</Link>
              </Button>
            ),
          }}
        />
      </div>
    </>
  );
}
