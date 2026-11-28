import type { ArticleQuery } from '@/types/domain';

/**
 * Query key factory. Keys are hierarchical arrays, so invalidating
 * qk.articles.all refreshes every article list, detail and tag cloud at once.
 */
export const qk = {
  articles: {
    all: ['articles'] as const,
    list: (q: Omit<ArticleQuery, 'cursor'>) => ['articles', 'list', q] as const,
    featured: ['articles', 'featured'] as const,
    trending: (limit: number) => ['articles', 'trending', limit] as const,
    related: (id: string) => ['articles', 'related', id] as const,
    detail: (slug: string) => ['articles', 'detail', slug] as const,
    edit: (id: string) => ['articles', 'edit', id] as const,
    mine: (status: string) => ['articles', 'mine', status] as const,
    drafts: (authorId: string) => ['articles', 'drafts', authorId] as const,
    tags: (limit: number) => ['articles', 'tags', limit] as const,
  },
  profiles: {
    all: ['profiles'] as const,
    byUsername: (username: string) => ['profiles', 'username', username] as const,
    byId: (id: string) => ['profiles', 'id', id] as const,
    writers: (limit: number) => ['profiles', 'writers', limit] as const,
    stats: (id: string) => ['profiles', 'stats', id] as const,
  },
  viewer: {
    all: ['viewer'] as const,
    article: (articleId: string) => ['viewer', 'article', articleId] as const,
    following: (userId: string) => ['viewer', 'following', userId] as const,
    bookmarks: (search: string) => ['viewer', 'bookmarks', search] as const,
  },
  comments: (articleId: string) => ['comments', articleId] as const,
};
