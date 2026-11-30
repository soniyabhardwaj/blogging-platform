/**
 * Data access: turns database rows into the exact domain shapes the frontend
 * uses (src/types/domain.ts). Counts are computed from real rows on read.
 */
import type {
  Article,
  ArticleSummary,
  ArticleWithAuthor,
  CommentWithAuthor,
  Profile,
  TopicSlug,
} from '../src/types/domain.ts';
import { all, get, type Row } from './db.ts';

/* ------------------------------------------------------------------ */
/* Profiles                                                            */
/* ------------------------------------------------------------------ */
const PROFILE_SQL = `
  SELECT p.*,
    (SELECT COUNT(*) FROM follows f WHERE f.following_id = p.id) AS followers_count,
    (SELECT COUNT(*) FROM follows f WHERE f.follower_id = p.id)  AS following_count
  FROM profiles p`;

function toProfile(r: Row): Profile {
  const links: Profile['links'] = {};
  if (r.website) links.website = String(r.website);
  if (r.twitter) links.twitter = String(r.twitter);
  if (r.github) links.github = String(r.github);
  if (r.linkedin) links.linkedin = String(r.linkedin);
  return {
    id: String(r.id),
    username: String(r.username),
    name: String(r.name),
    headline: String(r.headline ?? ''),
    bio: String(r.bio ?? ''),
    avatarUrl: r.avatar_url ? String(r.avatar_url) : null,
    location: r.location ? String(r.location) : undefined,
    links,
    joinedAt: String(r.joined_at),
    followersCount: Number(r.followers_count),
    followingCount: Number(r.following_count),
  };
}

export function profileById(id: string): Profile | null {
  const row = get(`${PROFILE_SQL} WHERE p.id = :id`, { id });
  return row ? toProfile(row) : null;
}

export function profileByUsername(username: string): Profile | null {
  const row = get(`${PROFILE_SQL} WHERE p.username = :u`, { u: username.toLowerCase() });
  return row ? toProfile(row) : null;
}

export function profilesByIds(ids: string[]): Map<string, Profile> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const params = Object.fromEntries(unique.map((id, i) => [`p${i}`, id]));
  const rows = all(`${PROFILE_SQL} WHERE p.id IN (${unique.map((_, i) => `:p${i}`).join(',')})`, params);
  return new Map(rows.map((r) => [String(r.id), toProfile(r)]));
}

export function listWriters(limit: number): Profile[] {
  return all(
    `${PROFILE_SQL}
     WHERE EXISTS (SELECT 1 FROM articles a WHERE a.author_id = p.id AND a.status = 'published')
     ORDER BY followers_count DESC, p.name ASC LIMIT :limit`,
    { limit },
  ).map(toProfile);
}

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */
const ARTICLE_SQL = `
  SELECT a.*,
    (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS likes_count,
    (SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id AND c.deleted = 0) AS comments_count,
    (SELECT json_group_array(tag) FROM (SELECT tag FROM article_tags t WHERE t.article_id = a.id ORDER BY t.position)) AS tags_json
  FROM articles a`;

function toArticle(r: Row): Article {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle),
    content: String(r.content),
    excerpt: String(r.excerpt),
    coverUrl: r.cover_url ? String(r.cover_url) : null,
    coverAlt: String(r.cover_alt),
    topic: String(r.topic) as TopicSlug,
    tags: JSON.parse(String(r.tags_json ?? '[]')) as string[],
    authorId: String(r.author_id),
    status: r.status === 'published' ? 'published' : 'draft',
    featured: Number(r.featured) === 1,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    publishedAt: r.published_at ? String(r.published_at) : null,
    wordCount: Number(r.word_count),
    readingMinutes: Number(r.reading_minutes),
    likesCount: Number(r.likes_count),
    commentsCount: Number(r.comments_count),
    viewsCount: Number(r.views_count),
    seoTitle: String(r.seo_title),
    seoDescription: String(r.seo_description),
  };
}

export function articles(where = '1 = 1', params: Record<string, unknown> = {}, tail = ''): Article[] {
  return all(`${ARTICLE_SQL} WHERE ${where} ${tail}`, params).map(toArticle);
}

export function articleById(id: string): Article | null {
  return articles('a.id = :id', { id })[0] ?? null;
}

export function withAuthors(list: Article[]): ArticleWithAuthor[] {
  const authors = profilesByIds(list.map((a) => a.authorId));
  return list.flatMap((a) => {
    const author = authors.get(a.authorId);
    return author ? [{ ...a, author }] : [];
  });
}

export function summaries(list: Article[]): ArticleSummary[] {
  return withAuthors(list).map(({ content: _content, ...rest }) => rest);
}

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */
export function commentsFor(articleId: string): CommentWithAuthor[] {
  const rows = all('SELECT * FROM comments WHERE article_id = :a ORDER BY created_at ASC', { a: articleId });
  const authors = profilesByIds(rows.map((r) => String(r.author_id)));
  return rows.flatMap((r) => {
    const author = authors.get(String(r.author_id));
    if (!author) return [];
    return [
      {
        id: String(r.id),
        articleId: String(r.article_id),
        authorId: String(r.author_id),
        parentId: r.parent_id ? String(r.parent_id) : null,
        body: Number(r.deleted) ? '' : String(r.body),
        createdAt: String(r.created_at),
        editedAt: r.edited_at ? String(r.edited_at) : null,
        deleted: Number(r.deleted) === 1,
        author,
      },
    ];
  });
}
