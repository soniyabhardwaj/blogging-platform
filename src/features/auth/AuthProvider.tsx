import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { qk } from '@/lib/queryKeys';
import { services } from '@/services';
import type { Session } from '@/types/domain';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';

/**
 * Owns the session. On any sign-in/out (including from another tab) it
 * refreshes cached queries, because likes, bookmarks and drafts depend on who is viewing.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void services.auth.getSession().then((s) => {
      if (!active) return;
      setSession(s);
      setReady(true);
    });
    const unsubscribe = services.auth.onAuthChange((s) => {
      setSession(s);
      void queryClient.invalidateQueries();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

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

  const status: AuthStatus = !ready ? 'loading' : session ? 'authenticated' : 'guest';

  const value = useMemo<AuthContextValue>(
    () => ({ status, session, profile: session ? profile : null, signIn, signUp, signOut }),
    [status, session, profile, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
