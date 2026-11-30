import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { services } from '@/services';

export function useNotifications() {
  const { status } = useAuth();
  return useQuery({
    queryKey: ['activity', 'notifications'],
    queryFn: () => services.activity.notifications(),
    enabled: status === 'authenticated',
    refetchInterval: 60_000, // pick up new likes, responses and follows while the tab is open
  });
}

export function useMarkNotificationsRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => services.activity.markNotificationsRead(),
    onSuccess: () => client.invalidateQueries({ queryKey: ['activity', 'notifications'] }),
  });
}

export function useFollowList(kind: 'followers' | 'following', userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['profiles', kind, userId],
    queryFn: () => (kind === 'followers' ? services.activity.followers(userId as string) : services.activity.following(userId as string)),
    enabled: !!userId && enabled,
  });
}

export function useAnalytics(days: number) {
  return useQuery({ queryKey: ['activity', 'analytics', days], queryFn: () => services.activity.analytics(days) });
}
