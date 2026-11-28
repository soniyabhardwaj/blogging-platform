import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { qk } from '@/lib/queryKeys';
import { services } from '@/services';
import type { ProfileUpdate } from '@/types/domain';

export function useProfile(username: string | undefined) {
  return useQuery({
    queryKey: qk.profiles.byUsername(username ?? ''),
    queryFn: () => services.profiles.getByUsername(username as string),
    enabled: !!username,
  });
}

export function useAuthorStats(userId: string | undefined) {
  return useQuery({
    queryKey: qk.profiles.stats(userId ?? ''),
    queryFn: () => services.profiles.getStats(userId as string),
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: ProfileUpdate) => services.profiles.update(patch),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: qk.profiles.all }),
        client.invalidateQueries({ queryKey: qk.articles.all }),
        client.invalidateQueries({ queryKey: ['comments'] }),
      ]),
  });
}
