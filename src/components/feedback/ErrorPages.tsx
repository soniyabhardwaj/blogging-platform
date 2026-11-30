import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { buttonClasses } from '@/components/ui/buttonStyles';

function ErrorLayout({ code, title, body, actions }: { code: string; title: string; body: ReactNode; actions: ReactNode }) {
  return (
    <section className="container-page flex min-h-[70vh] flex-col justify-center py-24">
      <p className="eyebrow text-accent-text">{code}</p>
      <h1 className="mt-5 max-w-3xl font-serif text-display font-medium text-ink">{title}</h1>
      <div className="mt-6 max-w-xl font-serif text-standfirst text-ink-muted">{body}</div>
      <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
    </section>
  );
}

export function NotFoundPage() {
  return (
    <>
      <title>Page not found · INK & SOUL</title>
      <ErrorLayout
        code="Error 404"
        title="This page went to press without us."
        body="The link may be old, or the story may have been unpublished by its writer. The rest of the magazine is right where you left it."
        actions={
          <>
            <Link to="/" className={buttonClasses('primary', 'lg')}>
              Back to the front page
            </Link>
            <Link to="/explore" className={buttonClasses('secondary', 'lg')}>
              Explore stories
            </Link>
          </>
        }
      />
    </>
  );
}

/** Route-level error element: catches errors thrown while rendering a page. */
export function RouteErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  if (import.meta.env.DEV) console.error(error);
  return (
    <ErrorLayout
      code="Something broke"
      title="We tore this page by accident."
      body="An unexpected error stopped this page from loading. Try again, and if it keeps happening, let us know."
      actions={
        <>
          <button type="button" onClick={() => window.location.reload()} className={buttonClasses('primary', 'lg')}>
            Reload the page
          </button>
          <a href="/" className={buttonClasses('secondary', 'lg')}>
            Go to the front page
          </a>
        </>
      }
    />
  );
}

interface BoundaryState {
  hasError: boolean;
}

/**
 * Last-resort error boundary around the whole app. Error boundaries must be
 * class components: React has no hook equivalent for componentDidCatch.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('INK & SOUL crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper p-8 text-center">
        <div className="max-w-md">
          <p className="eyebrow text-accent-text">Something broke</p>
          <h1 className="mt-4 font-serif text-headline-l font-medium text-ink">INK & SOUL hit an unexpected error.</h1>
          <button type="button" onClick={() => window.location.assign('/')} className={buttonClasses('primary', 'lg', 'mt-8')}>
            Reload INK & SOUL
          </button>
        </div>
      </div>
    );
  }
}
