import { z } from 'zod';
import { TOPIC_SLUGS, getTopic } from '../../src/content/topics.ts';
import { countWords, excerptFrom, htmlToText, normalizeTag, readingMinutes, slugify } from '../../src/lib/text.ts';
import { articleMetaSchema } from '../../src/lib/validation.ts';
import type { Article, ArticleSort } from '../../src/types/domain.ts';
import { newId, sha256 } from '../auth.ts';
import { all, get, run, transaction } from '../db.ts';
import { ApiError, clientIp, intParam, readJson, requireUser, type Ctx, type Router } from '../http.ts';
import { articleById, articles, summaries, withAuthors } from '../repo.ts';
import { sanitizeHtml } from '../sanitize.ts';

const DAY = 86_400_000;
const PUBLISHED = "a.status = 'published'";

/* ------------------------------------------------------------------ */
/* Ranking & search                                                    */
/* ------------------------------------------------------------------ */
const ageInDays = (iso: string | null) => (iso ? Math.max(0, (Date.now() - new Date(iso).getTime()) / DAY) : 365);
/** Popularity from real engagement: likes, responses and (lightly) reads. */
const popularity = (a: Article) => a.likesCount * 3 + a.commentsCount * 4 + a.viewsCount * 0.2;
/** Trending: popularity that decays with age, so new stories can rise. */
const trendScore = (a: Article) => (popularity(a) + 1) / Math.pow(ageInDays(a.publishedAt) + 2, 1.2);
const byLatest = (a: Article, b: Article) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');

/**
 * Weighted keyword search: title matches count most, then tags, writer and
 * topic, then subtitle, then body text. Every word must match somewhere.
 */
function searchScore(a: Article, authorText: string, terms: string[]) {
  const fields = {
    title: a.title.toLowerCase(),
    tags: a.tags.join(' ').replace(/-/g, ' '),
    author: authorText,
    topic: getTopic(a.topic)?.name.toLowerCase() ?? '',
    subtitle: a.subtitle.toLowerCase(),
    body: htmlToText(a.content).toLowerCase(),
  };
  let score = 0;
  for (const term of terms) {
    let s = 0;
    if (fields.title.includes(term)) s += 6;
    if (fields.tags.includes(term)) s += 4;
    if (fields.author.includes(term)) s += 4;
    if (fields.topic.includes(term)) s += 3;
    if (fields.subtitle.includes(term)) s += 2;
    if (fields.body.includes(term)) s += 1;
    if (s === 0) return 0;
    score += s;
  }
  return score;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function ownArticle(ctx: Ctx, id: string): Article {
  const userId = requireUser(ctx);
  const article = articleById(id);
  if (!article) throw new ApiError('not_found', 'That story no longer exists.');
  if (article.authorId !== userId) throw new ApiError('forbidden', 'You can only edit your own stories.');
  return article;
}

function uniqueSlug(title: string, ownId?: string) {
  const base = slugify(title) || 'untitled-story';
  let slug = base;
  for (let n = 2; get('SELECT 1 FROM articles WHERE slug = :s AND id != :id', { s: slug, id: ownId ?? '' }); n++) slug = `${base}-${n}`;
  return slug;
}

const imageUrl = z
  .string()
  .max(2000)
  .refine((v) => /^\/uploads\/[A-Za-z0-9_-]+\.(jpg|png|webp|gif)$/.test(v) || /^https:\/\/\S+$/.test(v), 'Images must be uploaded or use an https:// link.');

/** Drafts are saved often (autosave), so limits here are generous; publishing applies the strict rules. */
const draftSchema = z.object({
  title: z.string().max(200),
  subtitle: z.string().max(400),
  content: z.string().max(500_000),
  coverUrl: imageUrl.nullable(),
  coverAlt: z.string().max(300),
  topic: z.enum(TOPIC_SLUGS),
  tags: z.array(z.string().max(40)).max(10),
  seoTitle: z.string().max(200),
  seoDescription: z.string().max(400),
});

function derive(content: string) {
  const text = htmlToText(content);
  const wordCount = countWords(text);
  return { wordCount, readingMinutes: readingMinutes(wordCount), excerpt: excerptFrom(text, 200) };
}

function saveTags(articleId: string, tags: string[]) {
  run('DELETE FROM article_tags WHERE article_id = :a', { a: articleId });
  tags.forEach((tag, position) => run('INSERT INTO article_tags (article_id, tag, position) VALUES (:a, :t, :p)', { a: articleId, t: tag, p: position }));
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */
export function articleRoutes(r: Router) {
  r.get('/api/articles', (ctx) => {
    const q = ctx.url.searchParams;
    const topic = q.get('topic');
    const tag = q.get('tag');
    const author = q.get('author');
    const sort = (['latest', 'popular', 'discussed'].includes(q.get('sort') ?? '') ? q.get('sort') : 'latest') as ArticleSort;
    const cursor = intParam(ctx.url, 'cursor', 0, 100_000);
    const limit = intParam(ctx.url, 'limit', 8, 50) || 8;

    const where = [PUBLISHED];
    const params: Record<string, unknown> = {};
    if (topic) {
      where.push('a.topic = :topic');
      params.topic = topic;
    }
    if (author) {
      where.push('a.author_id = :author');
      params.author = author;
    }
    if (tag) {
      where.push('EXISTS (SELECT 1 FROM article_tags t WHERE t.article_id = a.id AND t.tag = :tag)');
      params.tag = tag;
    }
    let list = articles(where.join(' AND '), params);

    const terms = (q.get('search') ?? '').toLowerCase().split(/\s+/).filter((t) => t.length > 1).slice(0, 8);
    if (terms.length) {
      const authors = new Map(
        all<{ id: string; name: string; username: string }>('SELECT id, name, username FROM profiles').map((p) => [p.id, `${p.name} ${p.username}`.toLowerCase()]),
      );
      list = list.filter((a) => searchScore(a, authors.get(a.authorId) ?? '', terms) > 0);
    }

    if (sort === 'popular') list.sort((a, b) => popularity(b) - popularity(a) || byLatest(a, b));
    else if (sort === 'discussed') list.sort((a, b) => b.commentsCount - a.commentsCount || byLatest(a, b));
    else list.sort(byLatest);

    const page = list.slice(cursor, cursor + limit);
    return { items: summaries(page), nextCursor: cursor + limit < list.length ? cursor + limit : null, total: list.length };
  });

  r.get('/api/articles/featured', () => {
    const list = articles(PUBLISHED, {}, 'ORDER BY a.featured DESC, a.published_at DESC LIMIT 1');
    return { article: summaries(list)[0] ?? null };
  });

  r.get('/api/articles/trending', (ctx) => {
    const limit = intParam(ctx.url, 'limit', 6, 20) || 6;
    const list = articles(`${PUBLISHED} AND a.featured = 0`).sort((a, b) => trendScore(b) - trendScore(a));
    return { items: summaries(list.slice(0, limit)) };
  });

  r.get('/api/articles/:id/related', (ctx) => {
    const source = articleById(ctx.params.id ?? '');
    if (!source) return { items: [] };
    const limit = intParam(ctx.url, 'limit', 3, 12) || 3;
    const list = articles(`${PUBLISHED} AND a.id != :id`, { id: source.id })
      .map((a) => ({
        a,
        score: (a.topic === source.topic ? 3 : 0) + a.tags.filter((t) => source.tags.includes(t)).length * 2 + (a.authorId === source.authorId ? 1 : 0),
      }))
      .sort((x, y) => y.score - x.score || popularity(y.a) - popularity(x.a))
      .slice(0, limit)
      .map((x) => x.a);
    return { items: summaries(list) };
  });

  r.get('/api/articles/by-slug/:slug', (ctx) => {
    const article = articles('a.slug = :slug', { slug: ctx.params.slug })[0];
    // Drafts are visible to their author only; everyone else gets a 404.
    if (!article || (article.status !== 'published' && article.authorId !== ctx.userId)) {
      throw new ApiError('not_found', 'Story not found.');
    }
    return { article: withAuthors([article])[0] };
  });

  r.get('/api/articles/:id/edit', (ctx) => ({ article: ownArticle(ctx, ctx.params.id ?? '') }));

  r.get('/api/me/articles', (ctx) => {
    const userId = requireUser(ctx);
    const status = ctx.url.searchParams.get('status');
    const filtered = status === 'draft' || status === 'published';
    const where = filtered ? 'a.author_id = :u AND a.status = :status' : 'a.author_id = :u';
    const params = filtered ? { u: userId, status } : { u: userId };
    return { items: summaries(articles(where, params, 'ORDER BY a.updated_at DESC')) };
  });

  r.get('/api/profiles/:id/drafts', (ctx) => {
    // Drafts are private: only the owner gets anything back.
    if (!ctx.userId || ctx.userId !== ctx.params.id) return { items: [] };
    return { items: summaries(articles("a.author_id = :u AND a.status = 'draft'", { u: ctx.userId }, 'ORDER BY a.updated_at DESC')) };
  });

  r.get('/api/tags/popular', (ctx) => {
    const limit = intParam(ctx.url, 'limit', 24, 100) || 24;
    const rows = all<{ tag: string; count: number }>(
      `SELECT t.tag AS tag, COUNT(*) AS count FROM article_tags t JOIN articles a ON a.id = t.article_id
       WHERE ${PUBLISHED} GROUP BY t.tag ORDER BY count DESC, t.tag ASC LIMIT :limit`,
      { limit },
    );
    return { items: rows.map((row) => ({ tag: row.tag, count: Number(row.count) })) };
  });

  /* ---------------- Writing ---------------- */
  const save = async (ctx: Ctx, existing: Article | null) => {
    const userId = requireUser(ctx);
    const input = await readJson(ctx, draftSchema);
    const content = sanitizeHtml(input.content);
    const derived = derive(content);
    const tags = [...new Set(input.tags.map(normalizeTag).filter(Boolean))].slice(0, 5);
    const now = new Date().toISOString();
    const fields = {
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      content,
      excerpt: derived.excerpt,
      cover_url: input.coverUrl,
      cover_alt: input.coverAlt.trim(),
      topic: input.topic,
      word_count: derived.wordCount,
      reading_minutes: derived.readingMinutes,
      seo_title: input.seoTitle.trim(),
      seo_description: input.seoDescription.trim(),
      updated_at: now,
    };
    const id = existing?.id ?? newId('a');
    transaction(() => {
      if (existing) {
        // Published stories keep their URL; drafts follow their title.
        const slug = existing.status === 'published' ? existing.slug : uniqueSlug(fields.title, id);
        run(
          `UPDATE articles SET title=:title, subtitle=:subtitle, content=:content, excerpt=:excerpt, cover_url=:cover_url,
             cover_alt=:cover_alt, topic=:topic, word_count=:word_count, reading_minutes=:reading_minutes,
             seo_title=:seo_title, seo_description=:seo_description, updated_at=:updated_at, slug=:slug WHERE id=:id`,
          { ...fields, slug, id },
        );
      } else {
        run(
          `INSERT INTO articles (id, author_id, slug, title, subtitle, content, excerpt, cover_url, cover_alt, topic, status,
             created_at, updated_at, word_count, reading_minutes, seo_title, seo_description)
           VALUES (:id, :author, :slug, :title, :subtitle, :content, :excerpt, :cover_url, :cover_alt, :topic, 'draft',
             :updated_at, :updated_at, :word_count, :reading_minutes, :seo_title, :seo_description)`,
          { ...fields, id, author: userId, slug: uniqueSlug(fields.title) },
        );
      }
      saveTags(id, tags);
    });
    return { article: articleById(id) };
  };

  r.post('/api/articles', (ctx) => save(ctx, null));
  r.put('/api/articles/:id', (ctx) => save(ctx, ownArticle(ctx, ctx.params.id ?? '')));

  r.post('/api/articles/:id/publish', (ctx) => {
    const article = ownArticle(ctx, ctx.params.id ?? '');
    const meta = articleMetaSchema.safeParse(article);
    if (!meta.success) {
      const issue = meta.error.issues[0];
      throw new ApiError('validation', issue?.message ?? 'Check your story settings.', issue?.path[0]?.toString());
    }
    if (article.wordCount < 30) throw new ApiError('validation', 'Stories need at least 30 words before publishing.', 'content');
    const now = new Date().toISOString();
    run("UPDATE articles SET status='published', published_at=COALESCE(published_at, :now), updated_at=:now, slug=:slug WHERE id=:id", {
      now,
      id: article.id,
      slug: uniqueSlug(article.title, article.id),
    });
    return { article: articleById(article.id) };
  });

  r.post('/api/articles/:id/unpublish', (ctx) => {
    const article = ownArticle(ctx, ctx.params.id ?? '');
    run("UPDATE articles SET status='draft', updated_at=:now WHERE id=:id", { now: new Date().toISOString(), id: article.id });
    return { article: articleById(article.id) };
  });

  r.delete('/api/articles/:id', (ctx) => {
    const article = ownArticle(ctx, ctx.params.id ?? '');
    run('DELETE FROM articles WHERE id = :id', { id: article.id }); // likes, comments, tags cascade
    return { ok: true };
  });

  /** One read per reader per story per day; writers' own reads don't count. */
  r.post('/api/articles/:id/view', (ctx) => {
    const article = articleById(ctx.params.id ?? '');
    if (!article || article.status !== 'published' || article.authorId === ctx.userId) return { ok: true };
    const viewer = ctx.userId ?? sha256(`${clientIp(ctx.req)}|${ctx.req.headers['user-agent'] ?? ''}`);
    const day = new Date().toISOString().slice(0, 10);
    const inserted = run('INSERT OR IGNORE INTO article_views (article_id, viewer_key, day) VALUES (:a, :v, :d)', { a: article.id, v: viewer, d: day });
    if (inserted.changes > 0) run('UPDATE articles SET views_count = views_count + 1 WHERE id = :a', { a: article.id });
    return { ok: true };
  });
}

