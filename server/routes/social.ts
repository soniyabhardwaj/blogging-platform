import { z } from 'zod';
import { normalizeUsername } from '../../src/lib/text.ts';
import { commentSchema, profileSchema } from '../../src/lib/validation.ts';
import type { CommentThread } from '../../src/types/domain.ts';
import { newId } from '../auth.ts';
import { all, get, run } from '../db.ts';
import { ApiError, intParam, readJson, requireUser, type Ctx, type Router } from '../http.ts';
import { articleById, commentsFor, listWriters, profileById, profileByUsername, summaries, articles } from '../repo.ts';

function publishedArticle(id: string) {
  const article = articleById(id);
  if (!article || article.status !== 'published') throw new ApiError('not_found', 'That story is no longer available.');
  return article;
}

const avatarUrl = z
  .string()
  .max(2000)
  .refine((v) => /^\/uploads\/[A-Za-z0-9_-]+\.(jpg|png|webp|gif)$/.test(v) || /^https:\/\/\S+$/.test(v), 'Avatars must be uploaded or use an https:// link.')
  .nullable();

/** The same profile rules as the Settings form, plus the avatar. */
const profileUpdateSchema = profileSchema.extend({ avatarUrl });

const handle = (v: string) => v.trim().replace(/^@/, '') || null;

export function socialRoutes(r: Router) {
  /* ---------------- Profiles ---------------- */
  r.get('/api/profiles/by-username/:username', (ctx) => {
    const profile = profileByUsername(ctx.params.username ?? '');
    if (!profile) throw new ApiError('not_found', 'Writer not found.');
    return { profile };
  });

  r.get('/api/profiles/:id', (ctx) => {
    const profile = profileById(ctx.params.id ?? '');
    if (!profile) throw new ApiError('not_found', 'Writer not found.');
    return { profile };
  });

  r.get('/api/writers', (ctx) => ({ items: listWriters(intParam(ctx.url, 'limit', 6, 24) || 6) }));

  r.get('/api/profiles/:id/stats', (ctx) => {
    const id = ctx.params.id ?? '';
    const profile = profileById(id);
    if (!profile) throw new ApiError('not_found', 'Writer not found.');
    const mine = articles('a.author_id = :u', { u: id });
    const pub = mine.filter((a) => a.status === 'published');
    return {
      stats: {
        published: pub.length,
        // Draft counts are private: only the owner sees them.
        drafts: ctx.userId === id ? mine.length - pub.length : 0,
        totalViews: pub.reduce((n, a) => n + a.viewsCount, 0),
        totalLikes: pub.reduce((n, a) => n + a.likesCount, 0),
        totalComments: pub.reduce((n, a) => n + a.commentsCount, 0),
        followers: profile.followersCount,
      },
    };
  });

  r.get('/api/usernames/:username/available', (ctx) => {
    const name = normalizeUsername(ctx.params.username ?? '');
    const taken = get('SELECT 1 FROM profiles WHERE username = :u AND id != :me', { u: name, me: ctx.userId ?? '' });
    return { available: name.length >= 3 && !taken };
  });

  r.put('/api/me/profile', async (ctx) => {
    const userId = requireUser(ctx);
    const input = await readJson(ctx, profileUpdateSchema);
    const username = normalizeUsername(input.username);
    if (get('SELECT 1 FROM profiles WHERE username = :u AND id != :me', { u: username, me: userId })) {
      throw new ApiError('conflict', 'That username is taken.', 'username');
    }
    run(
      `UPDATE profiles SET name=:name, username=:username, headline=:headline, bio=:bio, avatar_url=:avatar,
         location=:location, website=:website, twitter=:twitter, github=:github, linkedin=:linkedin WHERE id=:id`,
      {
        id: userId,
        name: input.name.trim(),
        username,
        headline: input.headline.trim(),
        bio: input.bio.trim(),
        avatar: input.avatarUrl,
        location: input.location.trim() || null,
        website: input.website.trim() || null,
        twitter: handle(input.twitter),
        github: handle(input.github),
        linkedin: handle(input.linkedin),
      },
    );
    return { profile: profileById(userId) };
  });

  /* ---------------- Follows ---------------- */
  r.get('/api/profiles/:id/follow', (ctx) => ({
    following: !!ctx.userId && !!get('SELECT 1 FROM follows WHERE follower_id = :me AND following_id = :id', { me: ctx.userId, id: ctx.params.id }),
  }));

  const setFollow = (follow: boolean) => (ctx: Ctx) => {
    const me = requireUser(ctx);
    const id = ctx.params.id ?? '';
    if (id === me) throw new ApiError('validation', 'You can’t follow yourself.');
    if (!profileById(id)) throw new ApiError('not_found', 'Writer not found.');
    if (follow) run('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (:me, :id, :c)', { me, id, c: new Date().toISOString() });
    else run('DELETE FROM follows WHERE follower_id = :me AND following_id = :id', { me, id });
    return { followersCount: profileById(id)?.followersCount ?? 0 };
  };
  r.put('/api/profiles/:id/follow', setFollow(true));
  r.delete('/api/profiles/:id/follow', setFollow(false));

  /* ---------------- Likes & bookmarks ---------------- */
  r.get('/api/articles/:id/viewer', (ctx) => {
    const me = ctx.userId;
    const article = articleById(ctx.params.id ?? '');
    if (!me || !article) return { liked: false, bookmarked: false, followingAuthor: false };
    const p = { me, a: article.id };
    return {
      liked: !!get('SELECT 1 FROM likes WHERE user_id = :me AND article_id = :a', p),
      bookmarked: !!get('SELECT 1 FROM bookmarks WHERE user_id = :me AND article_id = :a', p),
      followingAuthor: !!get('SELECT 1 FROM follows WHERE follower_id = :me AND following_id = :au', { me, au: article.authorId }),
    };
  });

  const setLike = (like: boolean) => (ctx: Ctx) => {
    const me = requireUser(ctx);
    const article = publishedArticle(ctx.params.id ?? '');
    if (like) run('INSERT OR IGNORE INTO likes (user_id, article_id, created_at) VALUES (:me, :a, :c)', { me, a: article.id, c: new Date().toISOString() });
    else run('DELETE FROM likes WHERE user_id = :me AND article_id = :a', { me, a: article.id });
    return { likesCount: articleById(article.id)?.likesCount ?? 0 };
  };
  r.put('/api/articles/:id/like', setLike(true));
  r.delete('/api/articles/:id/like', setLike(false));

  r.put('/api/articles/:id/bookmark', (ctx) => {
    const me = requireUser(ctx);
    const article = publishedArticle(ctx.params.id ?? '');
    run('INSERT OR IGNORE INTO bookmarks (user_id, article_id, saved_at) VALUES (:me, :a, :c)', { me, a: article.id, c: new Date().toISOString() });
    return { ok: true };
  });
  r.delete('/api/articles/:id/bookmark', (ctx) => {
    const me = requireUser(ctx);
    run('DELETE FROM bookmarks WHERE user_id = :me AND article_id = :a', { me, a: ctx.params.id });
    return { ok: true };
  });

  r.get('/api/me/bookmarks', (ctx) => {
    const me = requireUser(ctx);
    const rows = all<{ article_id: string; saved_at: string }>('SELECT article_id, saved_at FROM bookmarks WHERE user_id = :me ORDER BY saved_at DESC', { me });
    const savedAt = new Map(rows.map((row) => [row.article_id, row.saved_at]));
    const params = Object.fromEntries(rows.map((row, i) => [`b${i}`, row.article_id]));
    const list = rows.length ? articles(`a.status = 'published' AND a.id IN (${rows.map((_, i) => `:b${i}`).join(',')})`, params) : [];
    const q = (ctx.url.searchParams.get('search') ?? '').trim().toLowerCase();
    const items = summaries(list)
      .filter((a) => !q || [a.title, a.subtitle, a.author.name, a.tags.join(' ')].join(' ').toLowerCase().includes(q))
      .map((article) => ({ savedAt: savedAt.get(article.id) ?? '', article }))
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return { items };
  });

  /* ---------------- Comments ---------------- */
  r.get('/api/articles/:id/comments', (ctx) => {
    const all = commentsFor(ctx.params.id ?? '');
    const threads: CommentThread[] = all
      .filter((c) => c.parentId === null)
      .map((c) => ({ ...c, replies: all.filter((reply) => reply.parentId === c.id && !reply.deleted) }))
      .filter((t) => !t.deleted || t.replies.length > 0); // keep deleted parents only while replies remain
    return { items: threads };
  });

  r.post('/api/articles/:id/comments', async (ctx) => {
    const me = requireUser(ctx);
    const article = publishedArticle(ctx.params.id ?? '');
    const input = await readJson(ctx, commentSchema.extend({ parentId: z.string().max(64).nullable().optional() }));
    // Replies are one level deep: replying to a reply attaches to its thread.
    let parentId: string | null = null;
    if (input.parentId) {
      const parent = get<{ id: string; parent_id: string | null; article_id: string }>('SELECT id, parent_id, article_id FROM comments WHERE id = :id', { id: input.parentId });
      if (!parent || parent.article_id !== article.id) throw new ApiError('not_found', 'That response was removed.');
      parentId = parent.parent_id ?? parent.id;
    }
    const id = newId('c');
    run('INSERT INTO comments (id, article_id, author_id, parent_id, body, created_at) VALUES (:id, :a, :me, :p, :b, :c)', {
      id,
      a: article.id,
      me,
      p: parentId,
      b: input.body.trim(),
      c: new Date().toISOString(),
    });
    return { comment: commentsFor(article.id).find((c) => c.id === id) };
  });

  const ownComment = (ctx: Ctx) => {
    const me = requireUser(ctx);
    const row = get<{ id: string; author_id: string; article_id: string; deleted: number }>('SELECT id, author_id, article_id, deleted FROM comments WHERE id = :id', { id: ctx.params.id });
    if (!row || row.deleted) throw new ApiError('not_found', 'Response not found.');
    if (row.author_id !== me) throw new ApiError('forbidden', 'You can only change your own responses.');
    return row;
  };

  r.patch('/api/comments/:id', async (ctx) => {
    const row = ownComment(ctx);
    const input = await readJson(ctx, commentSchema);
    run('UPDATE comments SET body = :b, edited_at = :e WHERE id = :id', { b: input.body.trim(), e: new Date().toISOString(), id: row.id });
    return { comment: commentsFor(row.article_id).find((c) => c.id === row.id) };
  });

  r.delete('/api/comments/:id', (ctx) => {
    const row = ownComment(ctx);
    const hasReplies = get('SELECT 1 FROM comments WHERE parent_id = :id AND deleted = 0', { id: row.id });
    // Keep the thread readable: a parent with replies becomes "deleted" instead of vanishing.
    if (hasReplies) run("UPDATE comments SET deleted = 1, body = '' WHERE id = :id", { id: row.id });
    else run('DELETE FROM comments WHERE id = :id', { id: row.id });
    return { ok: true };
  });
}
