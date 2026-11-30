import { Link, useParams } from 'react-router';
import { TagChip } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArticleFeed } from '@/features/articles/ArticleFeed';
import { usePopularTags } from '@/features/articles/hooks';
import { normalizeTag } from '@/lib/text';

export default function TagPage() {
  const { tag: raw = '' } = useParams();
  const tag = normalizeTag(decodeURIComponent(raw));
  const tags = usePopularTags(12);

  return (
    <>
      <title>{`#${tag} · INK & SOUL`}</title>
      <header className="border-b border-rule">
        <div className="container-page pt-12 pb-10 md:pt-16">
          <Link to="/topics" className="eyebrow text-ink-muted hover:text-ink">
            Tag
          </Link>
          <h1 className="mt-4 font-serif text-headline-xl font-medium text-ink">
            <span className="text-ink-faint">#</span>
            {tag}
          </h1>
        </div>
      </header>
      <div className="container-page grid gap-14 pt-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ArticleFeed
            query={{ tag, sort: 'latest' }}
            header={(total) => (
              <p className="mb-8 font-sans text-sm text-ink-muted" aria-live="polite">
                <span className="font-semibold text-ink numerals">{total}</span> {total === 1 ? 'story' : 'stories'} tagged #{tag}
              </p>
            )}
            empty={{
              title: `Nothing tagged #${tag} yet`,
              body: 'Tags appear when writers add them to published stories. Try a related tag or search instead.',
              action: (
                <Button asChild variant="secondary">
                  <Link to={`/explore?q=${encodeURIComponent(tag.replace(/-/g, ' '))}`}>Search for “{tag.replace(/-/g, ' ')}”</Link>
                </Button>
              ),
            }}
          />
        </div>
        <aside className="lg:col-span-4">
          <h2 className="eyebrow border-t-2 border-ink pt-3 text-ink">Other tags</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.data?.filter((t) => t.tag !== tag).map(({ tag: t }) => <TagChip key={t} tag={t} />)}
          </div>
        </aside>
      </div>
    </>
  );
}
