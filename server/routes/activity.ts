/**
 * Notifications, follower lists and writer analytics. Everything here is
 * derived from real rows (likes, comments, follows, article_views); no
 * separate notification records are duplicated.
 */
import type { DailyStat, Notification, NotificationType } from '../../src/types/domain.ts';
import { all, get, run } from '../db.ts';
import { ApiError, intParam, requireUser, type Router } from '../http.ts';
import { profileById, profilesByIds } from '../repo.ts';

interface ActivityRow {
  type: NotificationType;
  actor_id: string;
  article_id: string | null;
  slug: string | null;
  title: string | null;
  created_at: string;
  ref: string;
}

/** Likes and responses on my stories, replies to my responses, and new followers. Never my own actions. */
function activityFor(userId: string, limit: number): ActivityRow[] {
  return all<ActivityRow>(
    `SELECT * FROM (
       SELECT 'like' AS type, l.user_id AS actor_id, a.id AS article_id, a.slug, a.title, l.created_at, l.user_id || a.id AS ref
         FROM likes l JOIN articles a ON a.id = l.article_id
        WHERE a.author_id = :me AND l.user_id != :me
       UNION ALL
       SELECT 'comment', c.author_id, a.id, a.slug, a.title, c.created_at, c.id
         FROM comments c JOIN articles a ON a.id = c.article_id
        WHERE a.author_id = :me AND c.author_id != :me AND c.parent_id IS NULL AND c.deleted = 0
       UNION ALL
       SELECT 'reply', c.author_id, a.id, a.slug, a.title, c.created_at, c.id
         FROM comments c JOIN comments p ON p.id = c.parent_id JOIN articles a ON a.id = c.article_id
        WHERE p.author_id = :me AND c.author_id != :me AND c.deleted = 0
       UNION ALL
       SELECT 'follow', f.follower_id, NULL, NULL, NULL, f.created_at, f.follower_id
         FROM follows f WHERE f.following_id = :me
     ) ORDER BY created_at DESC LIMIT :limit`,
    { me: userId, limit },
  );
}

function seenAt(userId: string) {
  return get<{ seen_at: string }>('SELECT seen_at FROM notification_reads WHERE user_id = :u', { u: userId })?.seen_at ?? '';
}

export function activityRoutes(r: Router) {
  r.get('/api/me/notifications', (ctx) => {
    const me = requireUser(ctx);
    const rows = activityFor(me, intParam(ctx.url, 'limit', 50, 100) || 50);
    const actors = profilesByIds(rows.map((row) => row.actor_id));
    const seen = seenAt(me);
    const items: Notification[] = rows.flatMap((row) => {
      const actor = actors.get(row.actor_id);
      if (!actor) return [];
      return [
        {
          id: `${row.type}-${row.ref}`,
          type: row.type,
          actor,
          article: row.article_id ? { id: row.article_id, slug: String(row.slug), title: String(row.title) } : null,
          createdAt: row.created_at,
          unread: row.created_at > seen,
        },
      ];
    });
    return { items, unread: items.filter((n) => n.unread).length };
  });

  r.post('/api/me/notifications/read', (ctx) => {
    const me = requireUser(ctx);
    run(
      'INSERT INTO notification_reads (user_id, seen_at) VALUES (:u, :t) ON CONFLICT(user_id) DO UPDATE SET seen_at = excluded.seen_at',
      { u: me, t: new Date().toISOString() },
    );
    return { ok: true };
  });

  const followList = (column: 'follower_id' | 'following_id', other: 'follower_id' | 'following_id') => (ctx: { params: Record<string, string> }) => {
    const id = ctx.params.id ?? '';
    if (!profileById(id)) throw new ApiError('not_found', 'Writer not found.');
    const ids = all<{ id: string }>(`SELECT ${other} AS id FROM follows WHERE ${column} = :id ORDER BY created_at DESC LIMIT 200`, { id }).map((x) => x.id);
    const map = profilesByIds(ids);
    return { items: ids.flatMap((x) => map.get(x) ?? []) };
  };
  r.get('/api/profiles/:id/followers', followList('following_id', 'follower_id'));
  r.get('/api/profiles/:id/following', followList('follower_id', 'following_id'));

  /** Daily reads and likes across my published stories for the last N days. */
  r.get('/api/me/analytics', (ctx) => {
    const me = requireUser(ctx);
    const days = Math.max(7, Math.min(intParam(ctx.url, 'days', 30, 90) || 30, 90));
    const since = new Date(Date.now() - (days - 1) * 86_400_000).toISOString().slice(0, 10);
    const views = all<{ day: string; n: number }>(
      `SELECT v.day AS day, COUNT(*) AS n FROM article_views v JOIN articles a ON a.id = v.article_id
        WHERE a.author_id = :me AND v.day >= :since GROUP BY v.day`,
      { me, since },
    );
    const likes = all<{ day: string; n: number }>(
      `SELECT substr(l.created_at, 1, 10) AS day, COUNT(*) AS n FROM likes l JOIN articles a ON a.id = l.article_id
        WHERE a.author_id = :me AND substr(l.created_at, 1, 10) >= :since GROUP BY day`,
      { me, since },
    );
    const vMap = new Map(views.map((x) => [x.day, Number(x.n)]));
    const lMap = new Map(likes.map((x) => [x.day, Number(x.n)]));
    const series: DailyStat[] = Array.from({ length: days }, (_, i) => {
      const day = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
      return { day, views: vMap.get(day) ?? 0, likes: lMap.get(day) ?? 0 };
    });
    return { series };
  });
}
