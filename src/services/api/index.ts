/**
 * API-backed implementations of every service contract in ../types.ts.
 * The UI only knows these interfaces, never the endpoints.
 */
import type {
  Article,
  ArticleSummary,
  ArticleWithAuthor,
  AuthorStats,
  CommentThread,
  CommentWithAuthor,
  DailyStat,
  Notification,
  Page,
  Profile,
  SavedArticle,
  Session,
  ViewerState,
} from '@/types/domain';
import { AppError } from '../errors';
import type {
  ActivityService,
  ArticleService,
  AuthService,
  CommentService,
  EngagementService,
  InteractionService,
  MediaService,
  ProfileService,
} from '../types';
import { api, qs } from './client';

/* ------------------------------------------------------------------ */
/* Auth: changes are broadcast to this tab's listeners and other tabs. */
/* ------------------------------------------------------------------ */
const listeners = new Set<(s: Session | null) => void>();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('inkandsoul-auth') : null;
const emit = (session: Session | null, broadcast = true) => {
  listeners.forEach((l) => l(session));
  if (broadcast) channel?.postMessage(session);
};
channel?.addEventListener('message', (e: MessageEvent<Session | null>) => emit(e.data, false));

export const authService: AuthService = {
  async getSession() {
    return (await api<{ session: Session | null }>('GET', '/session')).session;
  },
  onAuthChange(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  async signUp(input) {
    const { session } = await api<{ session: Session }>('POST', '/auth/signup', input);
    emit(session);
    return session;
  },
  async signIn(input) {
    const { session } = await api<{ session: Session }>('POST', '/auth/login', input);
    emit(session);
    return session;
  },
  async signOut() {
    await api('POST', '/auth/logout', {});
    emit(null);
  },
  async requestPasswordReset(email) {
    await api('POST', '/auth/forgot', { email });
  },
  async resetPassword(input) {
    await api('POST', '/auth/reset', input);
  },
};

/* ------------------------------------------------------------------ */
export const profileService: ProfileService = {
  async getByUsername(username) {
    try {
      return (await api<{ profile: Profile }>('GET', `/profiles/by-username/${encodeURIComponent(username)}`)).profile;
    } catch (e) {
      if (e instanceof AppError && e.code === 'not_found') return null;
      throw e;
    }
  },
  async getById(id) {
    try {
      return (await api<{ profile: Profile }>('GET', `/profiles/${encodeURIComponent(id)}`)).profile;
    } catch (e) {
      if (e instanceof AppError && e.code === 'not_found') return null;
      throw e;
    }
  },
  async update(patch) {
    const { links, location, ...rest } = patch;
    const body = {
      ...rest,
      location: location ?? '',
      website: links.website ?? '',
      twitter: links.twitter ?? '',
      github: links.github ?? '',
      linkedin: links.linkedin ?? '',
    };
    return (await api<{ profile: Profile }>('PUT', '/me/profile', body)).profile;
  },
  async isUsernameAvailable(username) {
    return (await api<{ available: boolean }>('GET', `/usernames/${encodeURIComponent(username)}/available`)).available;
  },
  async listWriters(limit) {
    return (await api<{ items: Profile[] }>('GET', `/writers${qs({ limit })}`)).items;
  },
  async getStats(userId) {
    return (await api<{ stats: AuthorStats }>('GET', `/profiles/${encodeURIComponent(userId)}/stats`)).stats;
  },
};

/* ------------------------------------------------------------------ */
export const articleService: ArticleService = {
  list: (q) =>
    api<Page<ArticleSummary>>('GET', `/articles${qs({ search: q.search, topic: q.topic, tag: q.tag, sort: q.sort, author: q.authorId, cursor: q.cursor, limit: q.limit })}`),
  async featured() {
    return (await api<{ article: ArticleSummary | null }>('GET', '/articles/featured')).article;
  },
  async trending(limit) {
    return (await api<{ items: ArticleSummary[] }>('GET', `/articles/trending${qs({ limit })}`)).items;
  },
  async related(articleId, limit) {
    return (await api<{ items: ArticleSummary[] }>('GET', `/articles/${articleId}/related${qs({ limit })}`)).items;
  },
  async getBySlug(slug) {
    try {
      return (await api<{ article: ArticleWithAuthor }>('GET', `/articles/by-slug/${encodeURIComponent(slug)}`)).article;
    } catch (e) {
      if (e instanceof AppError && e.code === 'not_found') return null;
      throw e;
    }
  },
  async getForEdit(id) {
    return (await api<{ article: Article }>('GET', `/articles/${encodeURIComponent(id)}/edit`)).article;
  },
  async listMine(status) {
    return (await api<{ items: ArticleSummary[] }>('GET', `/me/articles${qs({ status: status === 'all' ? undefined : status })}`)).items;
  },
  async listDraftsByAuthor(authorId) {
    return (await api<{ items: ArticleSummary[] }>('GET', `/profiles/${encodeURIComponent(authorId)}/drafts`)).items;
  },
  async popularTags(limit) {
    return (await api<{ items: Array<{ tag: string; count: number }> }>('GET', `/tags/popular${qs({ limit })}`)).items;
  },
  async saveDraft({ id, ...input }) {
    const res = id ? await api<{ article: Article }>('PUT', `/articles/${id}`, input) : await api<{ article: Article }>('POST', '/articles', input);
    return res.article;
  },
  async publish(id) {
    return (await api<{ article: Article }>('POST', `/articles/${id}/publish`, {})).article;
  },
  async unpublish(id) {
    return (await api<{ article: Article }>('POST', `/articles/${id}/unpublish`, {})).article;
  },
  async remove(id) {
    await api('DELETE', `/articles/${id}`);
  },
  async recordView(articleId) {
    await api('POST', `/articles/${articleId}/view`, {});
  },
};

/* ------------------------------------------------------------------ */
export const interactionService: InteractionService = {
  getViewerState: (articleId) => api<ViewerState>('GET', `/articles/${articleId}/viewer`),
  setLiked: (articleId, liked) => api<{ likesCount: number }>(liked ? 'PUT' : 'DELETE', `/articles/${articleId}/like`, liked ? {} : undefined),
  async setBookmarked(articleId, bookmarked) {
    await api(bookmarked ? 'PUT' : 'DELETE', `/articles/${articleId}/bookmark`, bookmarked ? {} : undefined);
  },
  async isFollowing(userId) {
    return (await api<{ following: boolean }>('GET', `/profiles/${encodeURIComponent(userId)}/follow`)).following;
  },
  setFollowing: (userId, following) =>
    api<{ followersCount: number }>(following ? 'PUT' : 'DELETE', `/profiles/${encodeURIComponent(userId)}/follow`, following ? {} : undefined),
  async listBookmarks(search) {
    return (await api<{ items: SavedArticle[] }>('GET', `/me/bookmarks${qs({ search })}`)).items;
  },
};

/* ------------------------------------------------------------------ */
export const commentService: CommentService = {
  async list(articleId) {
    return (await api<{ items: CommentThread[] }>('GET', `/articles/${articleId}/comments`)).items;
  },
  async create({ articleId, body, parentId }) {
    return (await api<{ comment: CommentWithAuthor }>('POST', `/articles/${articleId}/comments`, { body, parentId: parentId ?? null })).comment;
  },
  async update(id, body) {
    return (await api<{ comment: CommentWithAuthor }>('PATCH', `/comments/${id}`, { body })).comment;
  },
  async remove(id) {
    await api('DELETE', `/comments/${id}`);
  },
};

/* ------------------------------------------------------------------ */
/* Images are resized in the browser first, so uploads stay small.     */
/* ------------------------------------------------------------------ */
const MAX_BYTES = 8 * 1024 * 1024;

async function resize(file: File, maxWidth: number): Promise<Blob> {
  if (file.type === 'image/gif') return file; // keep animation
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new AppError('unknown', 'Your browser could not process this image.'))), 'image/jpeg', 0.85),
  );
}

export const mediaService: MediaService = {
  async uploadImage(file, purpose) {
    if (!file.type.startsWith('image/')) throw new AppError('validation', 'Please choose an image file (JPG, PNG, WebP or GIF).');
    if (file.size > MAX_BYTES) throw new AppError('validation', 'Images must be under 8 MB.');
    const blob = await resize(file, purpose === 'avatar' ? 480 : 1800);
    return (await api<{ url: string }>('POST', '/uploads', blob)).url;
  },
};

/* ------------------------------------------------------------------ */
export const engagementService: EngagementService = {
  async subscribeNewsletter(email) {
    return (await api<{ status: 'subscribed' | 'already_subscribed' }>('POST', '/newsletter', { email })).status;
  },
  async sendContactMessage(message) {
    await api('POST', '/contact', message);
  },
};

/* ------------------------------------------------------------------ */
export const activityService: ActivityService = {
  notifications: () => api<{ items: Notification[]; unread: number }>('GET', '/me/notifications'),
  async markNotificationsRead() {
    await api('POST', '/me/notifications/read', {});
  },
  async followers(userId) {
    return (await api<{ items: Profile[] }>('GET', `/profiles/${encodeURIComponent(userId)}/followers`)).items;
  },
  async following(userId) {
    return (await api<{ items: Profile[] }>('GET', `/profiles/${encodeURIComponent(userId)}/following`)).items;
  },
  async analytics(days) {
    return (await api<{ series: DailyStat[] }>('GET', `/me/analytics${qs({ days })}`)).series;
  },
};
