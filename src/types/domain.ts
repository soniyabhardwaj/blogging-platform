/**
 * Domain types: the shapes the UI works with.
 * The server (server/) returns exactly these shapes,
 * so components never depend on how or where data is stored.
 */

export type TopicSlug = 'technology' | 'design' | 'startups' | 'career' | 'productivity' | 'culture';

export interface Topic {
  slug: TopicSlug;
  name: string;
  description: string;
}

export interface SocialLinks {
  website?: string;
  twitter?: string;
  github?: string;
  linkedin?: string;
}

export interface Profile {
  id: string;
  username: string;
  name: string;
  /** A short professional line, e.g. "Design engineer at Fieldnote". */
  headline: string;
  bio: string;
  avatarUrl: string | null;
  location?: string;
  links: SocialLinks;
  joinedAt: string;
  followersCount: number;
  followingCount: number;
}

export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  /** Sanitized HTML produced by the editor. */
  content: string;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string;
  topic: TopicSlug;
  tags: string[];
  authorId: string;
  status: ArticleStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  wordCount: number;
  readingMinutes: number;
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  seoTitle: string;
  seoDescription: string;
}

/** An article joined with its author: what lists and pages render. */
export interface ArticleWithAuthor extends Article {
  author: Profile;
}

/** A lighter list item: list views never need the full HTML body. */
export type ArticleSummary = Omit<ArticleWithAuthor, 'content'>;

export type ArticleSort = 'latest' | 'popular' | 'discussed';

export interface ArticleQuery {
  search?: string;
  topic?: TopicSlug;
  tag?: string;
  sort?: ArticleSort;
  authorId?: string;
  cursor?: number;
  limit?: number;
}

export interface Page<T> {
  items: T[];
  nextCursor: number | null;
  total: number;
}

export interface ArticleDraftInput {
  id?: string;
  title: string;
  subtitle: string;
  content: string;
  coverUrl: string | null;
  coverAlt: string;
  topic: TopicSlug;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface Comment {
  id: string;
  articleId: string;
  authorId: string;
  parentId: string | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
  deleted: boolean;
}

export interface CommentWithAuthor extends Comment {
  author: Profile;
}

export interface CommentThread extends CommentWithAuthor {
  replies: CommentWithAuthor[];
}

export interface ViewerState {
  liked: boolean;
  bookmarked: boolean;
  followingAuthor: boolean;
}

export interface SavedArticle {
  savedAt: string;
  article: ArticleSummary;
}

export interface AuthorStats {
  published: number;
  drafts: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  followers: number;
}

export interface Session {
  userId: string;
  email: string;
}

export interface ProfileUpdate {
  name: string;
  username: string;
  headline: string;
  bio: string;
  avatarUrl: string | null;
  location?: string;
  links: SocialLinks;
}

export interface ContactMessage {
  name: string;
  email: string;
  topic: 'general' | 'writing' | 'partnership' | 'support';
  message: string;
}

export type NotificationType = 'like' | 'comment' | 'reply' | 'follow';

/** Derived from real activity rows (likes, comments, follows) on the server. */
export interface Notification {
  id: string;
  type: NotificationType;
  actor: Profile;
  article: { id: string; slug: string; title: string } | null;
  createdAt: string;
  unread: boolean;
}

export interface DailyStat {
  day: string;
  views: number;
  likes: number;
}
