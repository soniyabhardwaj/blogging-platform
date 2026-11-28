import { getTopic } from '@/content';
import { sanitizeHtml } from '@/lib/sanitize';
import { htmlToText, normalizeTag, slugify } from '@/lib/text';
import type {
  Article,
  ArticleDraftInput,
  ArticleQuery,
  ArticleSummary,
  ArticleWithAuthor,
} from '@/types/domain';
import { AppError } from '../errors';
import type { ArticleService } from '../types';
import {
  type DemoState,
  deriveArticleFields,
  findProfile,
  getState,
  latency,
  maybeFail,
  mutate,
  randomId,
  readSession,
  requireSession,
} from './db';

const DAY = 86_400_000;

function withAuthor(article: Article, s: DemoState): ArticleWithAuthor {
  return { ...article, author: findProfile(s, article.authorId) };
}

function toSummary(article: Article, s: DemoState): ArticleSummary {
  const { content: _content, ...rest } = withAuthor(article, s);
  return rest;
}

function published(s: DemoState) {
  return s.articles.filter((a) => a.status === 'published' && a.publishedAt);
}

function ageInDays(iso: string | null) {
  return iso ? Math.max(0, (Date.now() - new Date(iso).getTime()) / DAY) : 365;
}

/** All-time popularity: likes weigh most, views a little, comments in between. */
function popularity(a: Article) {
  return a.likesCount + a.viewsCount / 20 + a.commentsCount * 8;
}

/** Trending: popularity decays with age, so fresh stories can climb. */
function trendScore(a: Article) {
  return popularity(a) / Math.pow(ageInDays(a.publishedAt) + 2, 1.15);
}

const byLatest = (a: Article, b: Article) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */
const textCache = new Map<string, { updatedAt: string; text: string }>();

function bodyText(a: Article) {
  const cached = textCache.get(a.id);
  if (cached && cached.updatedAt === a.updatedAt) return cached.text;
  const text = htmlToText(a.content).toLowerCase();
  textCache.set(a.id, { updatedAt: a.updatedAt, text });
  return text;
}

/**
 * Weighted keyword search: title matches count most, then tags and author,
 * then subtitle, then body. Every term must appear somewhere (AND search).
 */
function searchScore(a: Article, s: DemoState, terms: string[]): number {
  const author = s.profiles.find((p) => p.id === a.authorId);
  const fields = {
    title: a.title.toLowerCase(),
    tags: a.tags.join(' ').replace(/-/g, ' '),
    author: `${author?.name ?? ''} ${author?.username ?? ''}`.toLowerCase(),
    topic: getTopic(a.topic)?.name.toLowerCase() ?? '',
    subtitle: a.subtitle.toLowerCase(),
    body: bodyText(a),
  };
  let score = 0;
  for (const term of terms) {
    let termScore = 0;
    if (fields.title.includes(term)) termScore += 6;
    if (fields.tags.includes(term)) termScore += 4;
    if (fields.author.includes(term)) termScore += 4;
    if (fields.topic.includes(term)) termScore += 3;
    if (fields.subtitle.includes(term)) termScore += 2;
    if (fields.body.includes(term)) termScore += 1;
    if (termScore === 0) return 0;
    score += termScore;
  }
  return score;
}

function uniqueSlug(s: DemoState, title: string, ownId?: string) {
  const base = slugify(title) || 'untitled-story';
  let slug = base;
  let n = 2;
  while (s.articles.some((a) => a.slug === slug && a.id !== ownId)) slug = `${base}-${n++}`;
  return slug;
}

function ownedArticle(s: DemoState, id: string, userId: string) {
  const article = s.articles.find((a) => a.id === id);
  if (!article) throw new AppError('not_found', 'That story no longer exists.');
  if (article.authorId !== userId) throw new AppError('forbidden', 'You can only edit your own stories.');
  return article;
}

/* ------------------------------------------------------------------ */
/* Service                                                             */
/* ------------------------------------------------------------------ */
export const demoArticleService: ArticleService = {
  async list(query: ArticleQuery) {
    await latency();
    maybeFail('articles');
    const s = await getState();
    const { search, topic, tag, sort = 'latest', authorId, cursor = 0, limit = 8 } = query;

    let items = published(s);
    if (topic) items = items.filter((a) => a.topic === topic);
    if (tag) items = items.filter((a) => a.tags.includes(tag));
    if (authorId) items = items.filter((a) => a.authorId === authorId);

    const terms = (search ?? '')
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 1);

    if (terms.length) {
      const scored = items
        .map((a) => ({ a, score: searchScore(a, s, terms) }))
        .filter((x) => x.score > 0);
      items = scored.map((x) => x.a);
    }

    if (sort === 'popular') items.sort((a, b) => popularity(b) - popularity(a));
    else if (sort === 'discussed') items.sort((a, b) => b.commentsCount - a.commentsCount || byLatest(a, b));
    else items.sort(byLatest);

    const page = items.slice(cursor, cursor + limit);
    return {
      items: page.map((a) => toSummary(a, s)),
      nextCursor: cursor + limit < items.length ? cursor + limit : null,
      total: items.length,
    };
  },

  async featured() {
    await latency();
    maybeFail('articles');
    const s = await getState();
    const list = published(s);
    const pick = list.find((a) => a.featured) ?? [...list].sort(byLatest)[0];
    return pick ? toSummary(pick, s) : null;
  },

  async trending(limit) {
    await latency();
    maybeFail('articles');
    const s = await getState();
    return published(s)
      .filter((a) => !a.featured)
      .sort((a, b) => trendScore(b) - trendScore(a))
      .slice(0, limit)
      .map((a) => toSummary(a, s));
  },

  async related(articleId, limit) {
    await latency();
    const s = await getState();
    const source = s.articles.find((a) => a.id === articleId);
    if (!source) return [];
    return published(s)
      .filter((a) => a.id !== articleId)
      .map((a) => ({
        a,
        score:
          (a.topic === source.topic ? 3 : 0) +
          a.tags.filter((t) => source.tags.includes(t)).length * 2 +
          (a.authorId === source.authorId ? 1 : 0),
      }))
      .sort((x, y) => y.score - x.score || popularity(y.a) - popularity(x.a))
      .slice(0, limit)
      .map((x) => toSummary(x.a, s));
  },

  async getBySlug(slug) {
    await latency();
    maybeFail('articles');
    const s = await getState();
    const article = s.articles.find((a) => a.slug === slug);
    if (!article) return null;
    if (article.status !== 'published' && article.authorId !== readSession()?.userId) return null;
    return withAuthor(article, s);
  },

  async getForEdit(id) {
    await latency();
    const session = requireSession();
    const s = await getState();
    return ownedArticle(s, id, session.userId);
  },

  async listMine(status) {
    await latency();
    const session = requireSession();
    const s = await getState();
    return s.articles
      .filter((a) => a.authorId === session.userId && (status === 'all' || a.status === status))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((a) => toSummary(a, s));
  },

  async listDraftsByAuthor(authorId) {
    await latency();
    const session = readSession();
    if (!session || session.userId !== authorId) return [];
    const s = await getState();
    return s.articles
      .filter((a) => a.authorId === authorId && a.status === 'draft')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((a) => toSummary(a, s));
  },

  async popularTags(limit) {
    await latency(60, 160);
    const s = await getState();
    const counts = new Map<string, number>();
    for (const a of published(s)) for (const t of a.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
      .slice(0, limit);
  },

  async saveDraft(input: ArticleDraftInput) {
    await latency(150, 300);
    maybeFail('editor');
    const session = requireSession();
    const content = sanitizeHtml(input.content);
    const derived = deriveArticleFields(content);
    const now = new Date().toISOString();
    const tags = [...new Set(input.tags.map(normalizeTag).filter(Boolean))].slice(0, 5);

    return mutate((s) => {
      if (input.id) {
        const article = ownedArticle(s, input.id, session.userId);
        Object.assign(article, {
          title: input.title.trim(),
          subtitle: input.subtitle.trim(),
          content,
          coverUrl: input.coverUrl,
          coverAlt: input.coverAlt.trim(),
          topic: input.topic,
          tags,
          seoTitle: input.seoTitle.trim(),
          seoDescription: input.seoDescription.trim(),
          updatedAt: now,
          ...derived,
          // Published stories keep their URL; drafts follow their title.
          slug: article.status === 'published' ? article.slug : uniqueSlug(s, input.title, article.id),
        });
        return structuredClone(article);
      }
      const article: Article = {
        id: randomId('a'),
        slug: uniqueSlug(s, input.title),
        title: input.title.trim(),
        subtitle: input.subtitle.trim(),
        content,
        coverUrl: input.coverUrl,
        coverAlt: input.coverAlt.trim(),
        topic: input.topic,
        tags,
        authorId: session.userId,
        status: 'draft',
        featured: false,
        createdAt: now,
        updatedAt: now,
        publishedAt: null,
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        seoTitle: input.seoTitle.trim(),
        seoDescription: input.seoDescription.trim(),
        ...derived,
      };
      s.articles.push(article);
      return structuredClone(article);
    });
  },

  async publish(id) {
    await latency();
    const session = requireSession();
    return mutate((s) => {
      const article = ownedArticle(s, id, session.userId);
      if (article.title.trim().length < 5) throw new AppError('validation', 'Give your story a title first.', 'title');
      if (article.wordCount < 30) throw new AppError('validation', 'Stories need at least 30 words before publishing.', 'content');
      article.status = 'published';
      article.publishedAt ??= new Date().toISOString();
      article.updatedAt = new Date().toISOString();
      article.slug = uniqueSlug(s, article.title, article.id);
      return structuredClone(article);
    });
  },

  async unpublish(id) {
    await latency();
    const session = requireSession();
    return mutate((s) => {
      const article = ownedArticle(s, id, session.userId);
      article.status = 'draft';
      article.updatedAt = new Date().toISOString();
      return structuredClone(article);
    });
  },

  async remove(id) {
    await latency();
    const session = requireSession();
    await mutate((s) => {
      ownedArticle(s, id, session.userId);
      s.articles = s.articles.filter((a) => a.id !== id);
      s.comments = s.comments.filter((c) => c.articleId !== id);
      s.likes = s.likes.filter((l) => l.articleId !== id);
      s.bookmarks = s.bookmarks.filter((b) => b.articleId !== id);
    });
  },

  async recordView(articleId) {
    // One view per article per browser per day, and never for your own story.
    const day = new Date().toISOString().slice(0, 10);
    const key = `inkspace:viewed:${articleId}:${day}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    const session = readSession();
    await mutate((s) => {
      const article = s.articles.find((a) => a.id === articleId);
      if (article && article.status === 'published' && article.authorId !== session?.userId) {
        article.viewsCount += 1;
      }
    });
  },
};
