import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/lib/queryKeys';
import { errorMessage, services } from '@/services';

export function useComments(articleId: string) {
  return useQuery({ queryKey: qk.comments(articleId), queryFn: () => services.comments.list(articleId) });
}

/** After a comment change, refresh the thread and the story's comment count. */
function useRefresh(articleId: string) {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: qk.comments(articleId) }),
      client.invalidateQueries({ queryKey: ['articles', 'detail'] }),
      client.invalidateQueries({ queryKey: ['articles', 'list'] }),
    ]);
}

export function useCreateComment(articleId: string) {
  const refresh = useRefresh(articleId);
  return useMutation({
    mutationFn: (input: { body: string; parentId?: string | null }) => services.comments.create({ articleId, ...input }),
    onSuccess: () => refresh(),
    onError: (error) => toast.error(errorMessage(error)),
  });
}

export function useUpdateComment(articleId: string) {
  const refresh = useRefresh(articleId);
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => services.comments.update(id, body),
    onSuccess: () => {
      toast.success('Comment updated.');
      return refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

export function useDeleteComment(articleId: string) {
  const refresh = useRefresh(articleId);
  return useMutation({
    mutationFn: (id: string) => services.comments.remove(id),
    onSuccess: () => {
      toast.success('Comment deleted.');
      return refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
