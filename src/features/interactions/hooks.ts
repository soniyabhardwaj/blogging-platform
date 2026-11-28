import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/auth-context';
import { qk } from '@/lib/queryKeys';
import { errorMessage, services } from '@/services';
import type { ArticleWithAuthor, Profile, ViewerState } from '@/types/domain';

/** Send guests to sign in, then bring them back to this exact page. */
export function useRequireSignIn() {
  const { status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    (reason: string) => {
      if (status === 'authenticated') return true;
      toast(reason, {
        action: {
          label: 'Sign in',
          onClick: () => navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`),
        },
      });
      return false;
    },
    [status, navigate, location],
  );
}

export function useViewerState(articleId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.viewer.article(articleId ?? ''),
    queryFn: () => services.interactions.getViewerState(articleId as string),
    enabled: !!articleId && status === 'authenticated',
  });
}

/**
 * Like with an optimistic update: the heart fills and the count changes
 * immediately; if the request fails, we roll both back and show a toast.
 */
export function useToggleLike(article: ArticleWithAuthor) {
  const client = useQueryClient();
  const viewerKey = qk.viewer.article(article.id);
  const detailKey = qk.articles.detail(article.slug);

  return useMutation({
    mutationFn: (liked: boolean) => services.interactions.setLiked(article.id, liked),
    onMutate: async (liked) => {
      await Promise.all([client.cancelQueries({ queryKey: viewerKey }), client.cancelQueries({ queryKey: detailKey })]);
      const prevViewer = client.getQueryData<ViewerState>(viewerKey);
      const prevDetail = client.getQueryData<ArticleWithAuthor | null>(detailKey);
      client.setQueryData<ViewerState>(viewerKey, (v) => ({ bookmarked: false, followingAuthor: false, ...v, liked }));
      client.setQueryData<ArticleWithAuthor | null>(detailKey, (a) =>
        a ? { ...a, likesCount: Math.max(0, a.likesCount + (liked ? 1 : -1)) } : a,
      );
      return { prevViewer, prevDetail };
    },
    onError: (error, _liked, ctx) => {
      client.setQueryData(viewerKey, ctx?.prevViewer);
      client.setQueryData(detailKey, ctx?.prevDetail);
      toast.error(errorMessage(error));
    },
    onSuccess: ({ likesCount }) => {
      client.setQueryData<ArticleWithAuthor | null>(detailKey, (a) => (a ? { ...a, likesCount } : a));
      void client.invalidateQueries({ queryKey: ['articles', 'list'] });
    },
  });
}

export function useToggleBookmark(articleId: string) {
  const client = useQueryClient();
  const viewerKey = qk.viewer.article(articleId);
  return useMutation({
    mutationFn: (bookmarked: boolean) => services.interactions.setBookmarked(articleId, bookmarked),
    onMutate: async (bookmarked) => {
      await client.cancelQueries({ queryKey: viewerKey });
      const prev = client.getQueryData<ViewerState>(viewerKey);
      client.setQueryData<ViewerState>(viewerKey, (v) => ({ liked: false, followingAuthor: false, ...v, bookmarked }));
      return { prev };
    },
    onError: (error, _b, ctx) => {
      client.setQueryData(viewerKey, ctx?.prev);
      toast.error(errorMessage(error));
    },
    onSuccess: (_data, bookmarked) => {
      toast.success(bookmarked ? 'Saved to your reading list.' : 'Removed from your reading list.');
      void client.invalidateQueries({ queryKey: ['viewer', 'bookmarks'] });
    },
  });
}

export function useIsFollowing(userId: string | undefined) {
  const { status, session } = useAuth();
  return useQuery({
    queryKey: qk.viewer.following(userId ?? ''),
    queryFn: () => services.interactions.isFollowing(userId as string),
    enabled: !!userId && status === 'authenticated' && session?.userId !== userId,
  });
}

export function useToggleFollow(profile: Pick<Profile, 'id' | 'name'>) {
  const client = useQueryClient();
  const key = qk.viewer.following(profile.id);
  return useMutation({
    mutationFn: (following: boolean) => services.interactions.setFollowing(profile.id, following),
    onMutate: async (following) => {
      await client.cancelQueries({ queryKey: key });
      const prev = client.getQueryData<boolean>(key);
      client.setQueryData(key, following);
      return { prev };
    },
    onError: (error, _f, ctx) => {
      client.setQueryData(key, ctx?.prev);
      toast.error(errorMessage(error));
    },
    onSuccess: (_data, following) => {
      if (following) toast.success(`You’re now following ${profile.name}.`);
      void client.invalidateQueries({ queryKey: qk.profiles.all });
      void client.invalidateQueries({ queryKey: qk.viewer.all });
    },
  });
}

export function useBookmarks(search: string) {
  return useQuery({
    queryKey: qk.viewer.bookmarks(search),
    queryFn: () => services.interactions.listBookmarks(search),
  });
}
