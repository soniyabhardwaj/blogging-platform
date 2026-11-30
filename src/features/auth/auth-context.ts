import { createContext, useContext } from 'react';
import type { Profile, Session } from '@/types/domain';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  /** The signed-in user's profile (null while loading or signed out). */
  profile: Profile | null;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  /** True when the server couldn't be reached (after retries). */
  connectionError: boolean;
  retryConnection: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
