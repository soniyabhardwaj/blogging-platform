import { useState } from 'react';
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { PageLoader } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/auth-context';
import type { AuthStatus } from '@/features/auth/auth-context';
import { safeRedirect } from '@/lib/safeRedirect';

/**
 * Protects account pages. Waits for the session check first, so a signed-in
 * reader never sees a flash of the login page on reload.
 */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <PageLoader label="Checking your session" />;
  if (status === 'guest') {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return <Outlet />;
}

/**
 * Login/signup pages. If you arrive already signed in, you're sent on to where
 * you were going. If you sign in *on* the page, the page itself decides where
 * to go next (e.g. signup → profile setup), so the guard stays out of the way.
 */
export function GuestOnly() {
  const { status } = useAuth();
  const [params] = useSearchParams();
  const [statusOnArrival, setStatusOnArrival] = useState<AuthStatus | null>(null);

  // Record the first resolved status (setting state during render is React's
  // recommended way to derive a value once, without an extra effect pass).
  if (statusOnArrival === null && status !== 'loading') setStatusOnArrival(status);

  if (status === 'loading') return <PageLoader />;
  if ((statusOnArrival ?? status) === 'authenticated') {
    return <Navigate to={safeRedirect(params.get('next'))} replace />;
  }
  return <Outlet />;
}
