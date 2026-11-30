/**
 * Service contracts. The UI depends on these interfaces only; `services/api`
 * implements them against the INK & SOUL server. Swapping the backend (for
 * example to a hosted database) means a new implementation, not new pages.
 */
import type {
  Article,
  ArticleDraftInput,
  ArticleQuery,
  ArticleSummary,
  ArticleWithAuthor,
  AuthorStats,
  CommentThread,
  CommentWithAuthor,
  ContactMessage,
  DailyStat,
  Notification,
  Page,
  Profile,
  ProfileUpdate,
  SavedArticle,
  Session,
  ViewerState,
} from '@/types/domain';

export interface AuthService {
  getSession(): Promise<Session | null>;
  onAuthChange(listener: (session: Session | null) => void): () => void;
  signUp(input: { name: string; email: string; password: string }): Promise<Session>;
  signIn(input: { email: string; password: string }): Promise<Session>;
  signOut(): Promise<void>;
  /** Always resolves the same way, so it can't reveal which emails have accounts. */
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(input: { token: string; password: string }): Promise<void>;
}

export interface ProfileService {
  getByUsername(username: string): Promise<Profile | null>;
  getById(id: string): Promise<Profile | null>;
  update(patch: ProfileUpdate): Promise<Profile>;
  isUsernameAvailable(username: string): Promise<boolean>;
  listWriters(limit: number): Promise<Profile[]>;
  getStats(userId: string): Promise<AuthorStats>;
}

export interface ArticleService {
  list(query: ArticleQuery): Promise<Page<ArticleSummary>>;
  featured(): Promise<ArticleSummary | null>;
  trending(limit: number): Promise<ArticleSummary[]>;
  related(articleId: string, limit: number): Promise<ArticleSummary[]>;
  getBySlug(slug: string): Promise<ArticleWithAuthor | null>;
  getForEdit(id: string): Promise<Article>;
  listMine(status: 'all' | 'draft' | 'published'): Promise<ArticleSummary[]>;
  listDraftsByAuthor(authorId: string): Promise<ArticleSummary[]>;
  popularTags(limit: number): Promise<Array<{ tag: string; count: number }>>;
  saveDraft(input: ArticleDraftInput): Promise<Article>;
  publish(id: string): Promise<Article>;
  unpublish(id: string): Promise<Article>;
  remove(id: string): Promise<void>;
  recordView(articleId: string): Promise<void>;
}

export interface InteractionService {
  getViewerState(articleId: string): Promise<ViewerState>;
  setLiked(articleId: string, liked: boolean): Promise<{ likesCount: number }>;
  setBookmarked(articleId: string, bookmarked: boolean): Promise<void>;
  isFollowing(userId: string): Promise<boolean>;
  setFollowing(userId: string, following: boolean): Promise<{ followersCount: number }>;
  listBookmarks(search?: string): Promise<SavedArticle[]>;
}

export interface CommentService {
  list(articleId: string): Promise<CommentThread[]>;
  create(input: { articleId: string; body: string; parentId?: string | null }): Promise<CommentWithAuthor>;
  update(id: string, body: string): Promise<CommentWithAuthor>;
  remove(id: string): Promise<void>;
}

export interface MediaService {
  /** Returns a URL that can be stored on an article or profile. */
  uploadImage(file: File, purpose: 'cover' | 'avatar' | 'inline'): Promise<string>;
}

export interface EngagementService {
  subscribeNewsletter(email: string): Promise<'subscribed' | 'already_subscribed'>;
  sendContactMessage(message: ContactMessage): Promise<void>;
}

export interface ActivityService {
  notifications(): Promise<{ items: Notification[]; unread: number }>;
  markNotificationsRead(): Promise<void>;
  followers(userId: string): Promise<Profile[]>;
  following(userId: string): Promise<Profile[]>;
  analytics(days: number): Promise<DailyStat[]>;
}

export interface Services {
  activity: ActivityService;
  auth: AuthService;
  profiles: ProfileService;
  articles: ArticleService;
  interactions: InteractionService;
  comments: CommentService;
  media: MediaService;
  engagement: EngagementService;
}
