import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { PageLoader } from '@/components/ui/Spinner';
import { ConnectionBanner } from './ConnectionBanner';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-[100] rounded-sm bg-ink px-4 py-2 font-sans text-sm text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Skip to content
    </a>
  );
}

/** Site chrome for every public and account page. */
export function RootLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <SkipLink />
      <ConnectionBanner />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="min-h-[70vh] pb-24 outline-none">
        <Suspense fallback={<PageLoader />}>
          {/* Keyed by path so each page gets a short fade-up entrance. */}
          <div key={pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </>
  );
}

/** Minimal chrome for the distraction-free editor. */
export function BareLayout() {
  return (
    <>
      <SkipLink />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  );
}
