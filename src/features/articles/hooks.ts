import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { qk } from '@/lib/queryKeys';
import { services } from '@/services';
import type { ArticleDraftInput, ArticleQuery } from '@/types/domain';

const PAGE_SIZE = 8;

/** Paginated article list for Explore, topics, tags and profiles (infinite scroll). */
export function useArticleFeed(query: Omit<ArticleQuery, 'cursor' | 'limit'>, pageSize = PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: qk.articles.list({ ...query, limit: pageSize }),
    queryFn: ({ pageParam }) => services.articles.list({ ...query, cursor: pageParam, limit: pageSize }),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // Keep showing previous results while a new search loads, so the page doesn't flash empty.
    placeholderData: keepPreviousData,
  });
}

export function useLatest(limit: number) {
  return useQuery({
    queryKey: qk.articles.list({ sort: 'latest', limit }),
    queryFn: () => services.articles.list({ sort: 'latest', limit }),
  });
}

export function useFeatured() {
  return useQuery({ queryKey: qk.articles.featured, queryFn: () => services.articles.featured() });
}

export function useTrending(limit = 6) {
  return useQuery({ queryKey: qk.articles.trending(limit), queryFn: () => services.articles.trending(limit) });
}

export function useRelated(articleId: string | undefined, limit = 3) {
  return useQuery({
    queryKey: qk.articles.related(articleId ?? ''),
    queryFn: () => services.articles.related(articleId as string, limit),
    enabled: !!articleId,
  });
}

export function useArticle(slug: string | undefined) {
  return useQuery({
    queryKey: qk.articles.detail(slug ?? ''),
    queryFn: () => services.articles.getBySlug(slug as string),
    enabled: !!slug,
  });
}

export function usePopularTags(limit = 24) {
  return useQuery({ queryKey: qk.articles.tags(limit), queryFn: () => services.articles.popularTags(limit) });
}

export function useMyArticles(status: 'all' | 'draft' | 'published' = 'all', enabled = true) {
  return useQuery({
    queryKey: qk.articles.mine(status),
    queryFn: () => services.articles.listMine(status),
    enabled,
  });
}

export function useAuthorDrafts(authorId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: qk.articles.drafts(authorId ?? ''),
    queryFn: () => services.articles.listDraftsByAuthor(authorId as string),
    enabled: !!authorId && enabled,
  });
}

export function useArticleForEdit(id: string | undefined) {
  return useQuery({
    queryKey: qk.articles.edit(id ?? ''),
    queryFn: () => services.articles.getForEdit(id as string),
    enabled: !!id,
    staleTime: Infinity, // the editor owns this data while open
    retry: false,
  });
}

/** After any write, refresh every article list and the author's stats. */
function useInvalidateArticles() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: qk.articles.all }),
      client.invalidateQueries({ queryKey: qk.profiles.all }),
      client.invalidateQueries({ queryKey: qk.viewer.all }),
    ]);
}

export function useSaveDraft() {
  const invalidate = useInvalidateArticles();
  return useMutation({
    mutationFn: (input: ArticleDraftInput) => services.articles.saveDraft(input),
    onSuccess: () => void invalidate(),
  });
}

export function usePublishArticle() {
  const invalidate = useInvalidateArticles();
  return useMutation({
    mutationFn: (id: string) => services.articles.publish(id),
    onSuccess: () => void invalidate(),
  });
}

export function useUnpublishArticle() {
  const invalidate = useInvalidateArticles();
  return useMutation({
    mutationFn: (id: string) => services.articles.unpublish(id),
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteArticle() {
  const invalidate = useInvalidateArticles();
  return useMutation({
    mutationFn: (id: string) => services.articles.remove(id),
    onSuccess: () => void invalidate(),
  });
}
