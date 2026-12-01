import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { TOPICS } from '@/content/topics';

const COLUMNS = [
  {
    heading: 'Read',
    links: [
      { to: '/explore', label: 'All stories' },
      { to: '/explore?sort=popular', label: 'Most popular' },
      { to: '/explore?sort=discussed', label: 'Most discussed' },
      { to: '/topics', label: 'Topics & tags' },
    ],
  },
  {
    heading: 'Write',
    links: [
      { to: '/write', label: 'Start a story' },
      { to: '/dashboard', label: 'Your stories' },
      { to: '/saved', label: 'Saved for later' },
      { to: '/signup', label: 'Join as a writer' },
    ],
  },
  {
    heading: 'The publication',
    links: [
      { to: '/about', label: 'About INK & SOUL' },
      { to: '/about#how-it-works', label: 'How it’s built' },
      { to: '/contact', label: 'Write to the editors' },
    ],
  },
];

/**
 * The footer as a printed colophon: a statement, the index of sections, and
 * the masthead set large enough to run off the page.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="overflow-hidden bg-press text-press-ink">
      <div className="container-page pt-16 md:pt-20">
        <div className="grid gap-14 border-b border-press-rule pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-accent">An independent publication</p>
            <p className="mt-4 max-w-sm font-serif text-[1.6rem] leading-snug">
              Considered writing on technology, design, work and culture, made to be read slowly.
            </p>
            <Link
              to="/signup"
              className="group mt-8 inline-flex items-center gap-2 border-b border-accent pb-1 font-sans text-sm font-medium text-press-ink transition-colors hover:text-accent"
            >
              Write with us
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            {COLUMNS.map((col) => (
              <div key={col.heading}>
                <h2 className="eyebrow text-press-muted">{col.heading}</h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="font-sans text-sm text-press-ink/85 transition-colors hover:text-accent">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2 className="eyebrow text-press-muted">Topics</h2>
              <ul className="mt-4 space-y-2.5">
                {TOPICS.map((t) => (
                  <li key={t.slug}>
                    <Link to={`/topics/${t.slug}`} className="font-sans text-sm text-press-ink/85 transition-colors hover:text-accent">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="flex flex-col gap-2 py-6 font-sans text-xs text-press-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Set in <span className="font-serif text-[0.85rem] text-press-ink italic">Newsreader</span> &amp; Instrument Sans. Printed on warm porcelain.
          </p>
          <p>© {year} INK & SOUL · Founding writers and stories are fictional · Photography from Unsplash</p>
        </div>
      </div>

      {/* The masthead, set large and allowed to bleed off the bottom edge. */}
      <p
        aria-hidden="true"
        className="mt-6 -mb-[0.14em] text-center font-serif text-[clamp(3rem,14.5vw,15rem)] leading-[0.85] font-semibold tracking-[-0.015em] whitespace-nowrap text-press-ink/95 select-none"
      >
        INK <span className="font-normal text-accent italic">&amp;</span> SOUL
      </p>
    </footer>
  );
}
