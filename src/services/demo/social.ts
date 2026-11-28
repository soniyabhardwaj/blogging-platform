/** Demo implementations for profiles, likes/bookmarks/follows, comments, media and engagement. */
import { normalizeUsername } from '@/lib/validation';
import type { CommentThread, CommentWithAuthor } from '@/types/domain';
import { AppError } from '../errors';
import type {
  CommentService,
  EngagementService,
  InteractionService,
  MediaService,
  ProfileService,
} from '../types';
import {
  type DemoState,
  findProfile,
  getState,
  latency,
  maybeFail,
  mutate,
  randomId,
  readSession,
  requireSession,
  toProfile,
} from './db';

/* ------------------------------------------------------------------ */
/* Profiles                                                            */
/* ------------------------------------------------------------------ */
export const demoProfileService: ProfileService = {
  async getByUsername(username) {
    await latency();
    maybeFail('profiles');
    const s = await getState();
    const stored = s.profiles.find((p) => p.username === username.toLowerCase());
    return stored ? toProfile(stored, s) : null;
  },

  async getById(id) {
    await latency(40, 120);
    const s = await getState();
    const stored = s.profiles.find((p) => p.id === id);
    return stored ? toProfile(stored, s) : null;
  },

  async update(patch) {
    await latency();
    const session = requireSession();
    const username = normalizeUsername(patch.username);
    return mutate((s) => {
      if (s.profiles.some((p) => p.username === username && p.id !== session.userId)) {
        throw new AppError('conflict', 'That username is taken.', 'username');
      }
      const profile = s.profiles.find((p) => p.id === session.userId);
      if (!profile) throw new AppError('not_found', 'Profile not found.');
      Object.assign(profile, {
        name: patch.name.trim(),
        username,
        headline: patch.headline.trim(),
        bio: patch.bio.trim(),
        avatarUrl: patch.avatarUrl,
        location: patch.location?.trim() || undefined,
        links: patch.links,
      });
      return toProfile(profile, s);
    });
  },

  async isUsernameAvailable(username) {
    await latency(80, 200);
    const s = await getState();
    const session = readSession();
    const name = normalizeUsername(username);
    return !s.profiles.some((p) => p.username === name && p.id !== session?.userId);
  },

  async listWriters(limit) {
    await latency();
    const s = await getState();
    const writerIds = new Set(s.articles.filter((a) => a.status === 'published').map((a) => a.authorId));
    return s.profiles
      .filter((p) => writerIds.has(p.id))
      .map((p) => toProfile(p, s))
      .sort((a, b) => b.followersCount - a.followersCount)
      .slice(0, limit);
  },

  async getStats(userId) {
    await latency();
    const s = await getState();
    const mine = s.articles.filter((a) => a.authorId === userId);
    const pub = mine.filter((a) => a.status === 'published');
    const profile = findProfile(s, userId);
    return {
      published: pub.length,
      drafts: mine.length - pub.length,
      totalViews: pub.reduce((n, a) => n + a.viewsCount, 0),
      totalLikes: pub.reduce((n, a) => n + a.likesCount, 0),
      totalComments: pub.reduce((n, a) => n + a.commentsCount, 0),
      followers: profile.followersCount,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Likes, bookmarks, follows                                           */
/* ------------------------------------------------------------------ */
function publishedArticle(s: DemoState, articleId: string) {
  const article = s.articles.find((a) => a.id === articleId && a.status === 'published');
  if (!article) throw new AppError('not_found', 'That story is no longer available.');
  return article;
}

export const demoInteractionService: InteractionService = {
  async getViewerState(articleId) {
    await latency(60, 160);
    const session = readSession();
    if (!session) return { liked: false, bookmarked: false, followingAuthor: false };
    const s = await getState();
    const article = s.articles.find((a) => a.id === articleId);
    return {
      liked: s.likes.some((l) => l.userId === session.userId && l.articleId === articleId),
      bookmarked: s.bookmarks.some((b) => b.userId === session.userId && b.articleId === articleId),
      followingAuthor: !!article && s.follows.some((f) => f.followerId === session.userId && f.followingId === article.authorId),
    };
  },

  async setLiked(articleId, liked) {
    await latency(100, 250);
    maybeFail('likes');
    const session = requireSession();
    return mutate((s) => {
      const article = publishedArticle(s, articleId);
      const has = s.likes.some((l) => l.userId === session.userId && l.articleId === articleId);
      if (liked && !has) {
        s.likes.push({ userId: session.userId, articleId, createdAt: new Date().toISOString() });
        article.likesCount += 1;
      } else if (!liked && has) {
        s.likes = s.likes.filter((l) => !(l.userId === session.userId && l.articleId === articleId));
        article.likesCount = Math.max(0, article.likesCount - 1);
      }
      return { likesCount: article.likesCount };
    });
  },

  async setBookmarked(articleId, bookmarked) {
    await latency(100, 250);
    maybeFail('bookmarks');
    const session = requireSession();
    await mutate((s) => {
      const has = s.bookmarks.some((b) => b.userId === session.userId && b.articleId === articleId);
      if (bookmarked && !has) {
        publishedArticle(s, articleId);
        s.bookmarks.push({ userId: session.userId, articleId, savedAt: new Date().toISOString() });
      } else if (!bookmarked && has) {
        s.bookmarks = s.bookmarks.filter((b) => !(b.userId === session.userId && b.articleId === articleId));
      }
    });
  },

  async isFollowing(userId) {
    await latency(40, 120);
    const session = readSession();
    if (!session) return false;
    const s = await getState();
    return s.follows.some((f) => f.followerId === session.userId && f.followingId === userId);
  },

  async setFollowing(userId, following) {
    await latency(100, 250);
    maybeFail('follows');
    const session = requireSession();
    if (userId === session.userId) throw new AppError('validation', 'You can’t follow yourself.');
    return mutate((s) => {
      findProfile(s, userId);
      const has = s.follows.some((f) => f.followerId === session.userId && f.followingId === userId);
      if (following && !has) s.follows.push({ followerId: session.userId, followingId: userId, createdAt: new Date().toISOString() });
      if (!following && has) s.follows = s.follows.filter((f) => !(f.followerId === session.userId && f.followingId === userId));
      return { followersCount: findProfile(s, userId).followersCount };
    });
  },

  async listBookmarks(search) {
    await latency();
    maybeFail('bookmarks');
    const session = requireSession();
    const s = await getState();
    const q = search?.trim().toLowerCase() ?? '';
    return s.bookmarks
      .filter((b) => b.userId === session.userId)
      .map((b) => {
        const article = s.articles.find((a) => a.id === b.articleId && a.status === 'published');
        if (!article) return null;
        const { content: _content, ...rest } = article;
        return { savedAt: b.savedAt, article: { ...rest, author: findProfile(s, article.authorId) } };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .filter(({ article }) =>
        !q ||
        [article.title, article.subtitle, article.author.name, article.tags.join(' ')].join(' ').toLowerCase().includes(q),
      )
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  },
};

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */
function commentWithAuthor(s: DemoState, id: string): CommentWithAuthor {
  const c = s.comments.find((x) => x.id === id);
  if (!c) throw new AppError('not_found', 'Comment not found.');
  return { ...c, author: findProfile(s, c.authorId) };
}

function syncCommentCount(s: DemoState, articleId: string) {
  const article = s.articles.find((a) => a.id === articleId);
  if (article) article.commentsCount = s.comments.filter((c) => c.articleId === articleId && !c.deleted).length;
}

export const demoCommentService: CommentService = {
  async list(articleId) {
    await latency();
    maybeFail('comments');
    const s = await getState();
    const all = s.comments
      .filter((c) => c.articleId === articleId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((c) => ({ ...c, author: findProfile(s, c.authorId) }));
    const threads: CommentThread[] = all
      .filter((c) => c.parentId === null)
      .map((c) => ({ ...c, replies: all.filter((r) => r.parentId === c.id) }));
    // Hide deleted comments that no longer anchor any replies.
    return threads.filter((t) => !t.deleted || t.replies.length > 0);
  },

  async create({ articleId, body, parentId }) {
    await latency();
    maybeFail('comments');
    const session = requireSession();
    const text = body.trim();
    if (text.length < 2) throw new AppError('validation', 'Write a little more before posting.');
    if (text.length > 2000) throw new AppError('validation', 'Comments can be up to 2,000 characters.');
    return mutate((s) => {
      publishedArticle(s, articleId);
      // Replies are one level deep: replying to a reply attaches to its parent.
      let parent: string | null = null;
      if (parentId) {
        const target = s.comments.find((c) => c.id === parentId);
        if (!target) throw new AppError('not_found', 'That comment was removed.');
        parent = target.parentId ?? target.id;
      }
      const id = randomId('c');
      s.comments.push({
        id,
        articleId,
        authorId: session.userId,
        parentId: parent,
        body: text,
        createdAt: new Date().toISOString(),
        editedAt: null,
        deleted: false,
      });
      syncCommentCount(s, articleId);
      return commentWithAuthor(s, id);
    });
  },

  async update(id, body) {
    await latency();
    const session = requireSession();
    const text = body.trim();
    if (text.length < 2) throw new AppError('validation', 'Write a little more before saving.');
    return mutate((s) => {
      const c = s.comments.find((x) => x.id === id);
      if (!c || c.deleted) throw new AppError('not_found', 'Comment not found.');
      if (c.authorId !== session.userId) throw new AppError('forbidden', 'You can only edit your own comments.');
      c.body = text;
      c.editedAt = new Date().toISOString();
      return commentWithAuthor(s, id);
    });
  },

  async remove(id) {
    await latency();
    const session = requireSession();
    await mutate((s) => {
      const c = s.comments.find((x) => x.id === id);
      if (!c) return;
      if (c.authorId !== session.userId) throw new AppError('forbidden', 'You can only delete your own comments.');
      const hasReplies = s.comments.some((r) => r.parentId === id && !r.deleted);
      if (hasReplies) {
        c.deleted = true;
        c.body = '';
      } else {
        s.comments = s.comments.filter((x) => x.id !== id);
      }
      syncCommentCount(s, c.articleId);
    });
  },
};

/* ------------------------------------------------------------------ */
/* Media: images are resized in the browser and stored as data URLs.   */
/* ------------------------------------------------------------------ */
const MAX_BYTES = 8 * 1024 * 1024;

async function resizeToDataUrl(file: File, maxWidth: number, quality: number): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new AppError('unknown', 'Your browser could not process this image.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}

export const demoMediaService: MediaService = {
  async uploadImage(file, purpose) {
    if (!file.type.startsWith('image/')) throw new AppError('validation', 'Please choose an image file (JPG, PNG or WebP).');
    if (file.size > MAX_BYTES) throw new AppError('validation', 'Images must be under 8 MB.');
    requireSession();
    const width = purpose === 'avatar' ? 400 : purpose === 'cover' ? 1600 : 1400;
    return resizeToDataUrl(file, width, purpose === 'avatar' ? 0.85 : 0.78);
  },
};

/* ------------------------------------------------------------------ */
/* Newsletter & contact                                                */
/* ------------------------------------------------------------------ */
export const demoEngagementService: EngagementService = {
  async subscribeNewsletter(email) {
    await latency(300, 600);
    maybeFail('newsletter');
    const normalized = email.trim().toLowerCase();
    return mutate((s) => {
      if (s.newsletter.some((n) => n.email === normalized)) return 'already_subscribed' as const;
      s.newsletter.push({ email: normalized, createdAt: new Date().toISOString() });
      return 'subscribed' as const;
    });
  },

  async sendContactMessage(message) {
    await latency(400, 700);
    maybeFail('contact');
    await mutate((s) => {
      s.messages.push({ ...message, id: randomId('m'), createdAt: new Date().toISOString() });
    });
  },
};
