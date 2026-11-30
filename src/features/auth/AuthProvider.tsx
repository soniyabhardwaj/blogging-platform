import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { qk } from '@/lib/queryKeys';
import { services } from '@/services';
import type { Session } from '@/types/domain';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';

const SESSION_KEY = ['session'] as const;

/**
 * Owns the session. The session check is a query with retries, so a server
 * that's still starting (or a flaky connection) doesn't leave the app stuck:
 * after a few attempts we fall back to "signed out" and report the problem.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => services.auth.getSession(),
    retry: 3,
    retryDelay: (attempt) => Math.min(600 * 2 ** attempt, 4000),
    staleTime: Infinity,
  });
  const session = sessionQuery.data ?? null;

  // Sign-in/out (in this tab or another) updates the session and refreshes
  // everything else, because likes, bookmarks and drafts depend on who's viewing.
  useEffect(
    () =>
      services.auth.onAuthChange((next) => {
        queryClient.setQueryData<Session | null>(SESSION_KEY, next);
        void queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' });
      }),
    [queryClient],
  );

  const userId = session?.userId;
  const { data: profile = null } = useQuery({
    queryKey: qk.profiles.byId(userId ?? 'anonymous'),
    queryFn: () => services.profiles.getById(userId as string),
    enabled: !!userId,
  });

  const signIn = useCallback<AuthContextValue['signIn']>(async (input) => {
    await services.auth.signIn(input);
  }, []);
  const signUp = useCallback<AuthContextValue['signUp']>(async (input) => {
    await services.auth.signUp(input);
  }, []);
  const signOut = useCallback(async () => {
    await services.auth.signOut();
  }, []);
  const retryConnection = useCallback(() => void sessionQuery.refetch(), [sessionQuery]);

  const status: AuthStatus = sessionQuery.isPending ? 'loading' : session ? 'authenticated' : 'guest';
  const connectionError = sessionQuery.isError && !sessionQuery.isFetching;

  const value = useMemo<AuthContextValue>(
    () => ({ status, session, profile: session ? profile : null, signIn, signUp, signOut, connectionError, retryConnection }),
    [status, session, profile, signIn, signUp, signOut, connectionError, retryConnection],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
