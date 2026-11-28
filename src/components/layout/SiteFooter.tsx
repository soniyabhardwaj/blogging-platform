import { Link } from 'react-router';
import { TOPICS } from '@/content/topics';
import { appMode } from '@/services';
import { Logo } from './Logo';

const COLUMNS = [
  {
    heading: 'Read',
    links: [
      { to: '/explore', label: 'Explore stories' },
      { to: '/explore?sort=popular', label: 'Most popular' },
      { to: '/explore?sort=discussed', label: 'Most discussed' },
      { to: '/topics', label: 'All topics & tags' },
    ],
  },
  {
    heading: 'Write',
    links: [
      { to: '/write', label: 'Start a story' },
      { to: '/dashboard', label: 'Your stories' },
      { to: '/saved', label: 'Saved for later' },
      { to: '/settings', label: 'Settings' },
    ],
  },
  {
    heading: 'INKSPACE',
    links: [
      { to: '/about', label: 'About' },
      { to: '/about#demo-mode', label: 'How it works' },
      { to: '/contact', label: 'Contact' },
      { to: '/signup', label: 'Create an account' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper-sunken/60">
      <div className="container-page pt-14 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs font-serif text-lg leading-snug text-ink-muted italic">
              Considered writing on technology, design, work and culture, made to be read slowly.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {COLUMNS.map((col) => (
              <div key={col.heading}>
                <h2 className="eyebrow text-ink">{col.heading}</h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="font-sans text-sm text-ink-muted transition-colors hover:text-ink">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2 className="eyebrow text-ink">Topics</h2>
              <ul className="mt-4 space-y-2.5">
                {TOPICS.map((t) => (
                  <li key={t.slug}>
                    <Link to={`/topics/${t.slug}`} className="font-sans text-sm text-ink-muted transition-colors hover:text-ink">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-rule pt-6 font-sans text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} INKSPACE. A portfolio project; writers and stories are fictional.</p>
          <p>
            {appMode === 'demo' ? 'Demo mode: data is stored in your browser.' : 'Live mode'} · Photography from Unsplash
          </p>
        </div>
      </div>
    </footer>
  );
}
