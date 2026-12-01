import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { CoverImage } from '@/components/ui/CoverImage';
import { SectionMasthead } from '@/components/ui/SectionMasthead';
import { unsplash } from '@/lib/images';

const PRINCIPLES = [
  {
    title: 'Pages have an end.',
    body: 'Stories finish. There is no autoplaying feed underneath, no “up next” countdown. When you reach the bottom, you are done, and that is the point.',
  },
  {
    title: 'Writers own their work.',
    body: 'Every story has a person’s name on it and a stable address that will still work years from now. Writers can edit, unpublish or delete at any time.',
  },
  {
    title: 'Chronology and curation, not prediction.',
    body: 'You see what was published and what our editors chose. We rank by what readers actually valued, likes and thoughtful responses, rather than by time-on-site.',
  },
  {
    title: 'Typography is a feature.',
    body: 'Reading should feel like holding a well-made magazine: generous margins, a comfortable measure, and type set for the screen it is read on.',
  },
];

export default function AboutPage() {
  return (
    <>
      <title>About · INK & SOUL</title>
      <header className="container-page border-b border-rule pt-12 pb-14 md:pt-20 md:pb-20">
        <p className="eyebrow text-ink-muted">About INK & SOUL</p>
        <h1 className="mt-5 max-w-4xl font-serif text-display font-medium text-ink">
          A slower, better-made place to read and write on the internet.
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-standfirst text-ink-muted">
          INK & SOUL is a publishing platform for considered writing on technology, design, startups, careers, productivity and culture.
          We built it for readers who miss finishing things, and writers who would rather be read well than seen briefly.
        </p>
      </header>

      <div className="container-page space-y-24 pt-16">
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <CoverImage
            src={unsplash('1495446815901-a7297e633e8d')}
            alt="Worn hardback books standing on a shelf"
            ratio={4 / 3}
            widths={[640, 1000]}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="lg:col-span-6"
          />
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-accent-text">Why we exist</p>
            <p className="mt-4 font-serif text-[1.35rem] leading-relaxed text-ink">
              Most of the internet is optimised for the next scroll. Writing that takes an afternoon to think through is published into
              feeds that forget it by evening.
            </p>
            <p className="mt-4 font-serif text-[1.15rem] leading-relaxed text-ink-muted">
              INK & SOUL is our answer: a calm, fast reading experience, a writing tool that gets out of the way, and a community that
              responds in full sentences.
            </p>
          </div>
        </section>

        <section aria-labelledby="the-name" className="grid gap-10 border-y border-rule py-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="the-name" className="eyebrow text-ink-muted">The name</h2>
            <p className="mt-4 font-serif text-display leading-none font-medium text-ink" aria-hidden="true">
              Ink <span className="font-normal text-accent-text italic">&amp;</span> Soul
            </p>
          </div>
          <dl className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
            <div>
              <dt className="font-serif text-headline-m font-medium text-ink">Ink</dt>
              <dd className="mt-2 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">
                The craft. Drafting, cutting, choosing the right word, setting it on the page with care. It’s why the site looks like
                paper and type: warm pages, rich ink, a single peach accent.
              </dd>
            </div>
            <div>
              <dt className="font-serif text-headline-m font-medium text-ink">Soul</dt>
              <dd className="mt-2 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">
                The voice. The reason a piece is worth reading at all: a real person, thinking honestly about something they care
                about. Every story here carries a name and a face.
              </dd>
            </div>
            <p className="font-serif text-[1.2rem] leading-relaxed text-ink italic sm:col-span-2">
              Good writing needs both. The ampersand in our name, set in peach, is where they meet.
            </p>
          </dl>
        </section>

        <section aria-labelledby="principles">
          <SectionMasthead id="principles" number="01" label="Principles" title="Four promises we design every page around." />
          <ol className="grid gap-x-12 sm:grid-cols-2">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="border-t border-rule py-7">
                <span className="font-sans text-xs text-ink-faint numerals">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 font-serif text-headline-m font-medium text-ink">{p.title}</h3>
                <p className="mt-2 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="how-it-works" aria-labelledby="how-it-works-heading" className="scroll-mt-24">
          <SectionMasthead id="how-it-works-heading" number="02" label="How it’s built" title="Small, fast and secure by default." />
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 font-sans text-[0.9375rem] leading-relaxed text-ink-muted lg:col-span-7">
              <p>
                INK & SOUL is a full-stack application. The interface is a React single-page app; behind it, a small Node.js
                server owns every account, story, like, follow and response in a SQLite database. Nothing is faked in the browser:
                if you see a number on the page, it was counted from real rows.
              </p>
              <p>
                Passwords are stored only as scrypt hashes. Sessions live in secure, httpOnly cookies that page scripts can’t read.
                The server checks ownership on every change, so only a writer can edit, publish or delete their own work, and story
                HTML is sanitized both when it’s saved and when it’s shown.
              </p>
              <p>The founding writers and their stories are fictional sample content written for this project. Photography is from Unsplash.</p>
            </div>
            <dl className="grid content-start gap-px overflow-hidden rounded-sm border border-rule bg-rule lg:col-span-5">
              {[
                ['Interface', 'React 19, TypeScript, Tailwind CSS'],
                ['Routing & data', 'React Router, TanStack Query'],
                ['Editor', 'TipTap rich-text editor'],
                ['Validation', 'Zod, shared by browser and server'],
                ['Server', 'Node.js (built-in http, crypto)'],
                ['Database', 'SQLite via node:sqlite'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 bg-paper px-5 py-3.5 font-sans text-sm">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="text-right text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="flex flex-col items-start gap-6 border-t-2 border-ink pt-10 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-2xl font-serif text-headline-l font-medium text-ink">Have something worth saying? We’d love to read it.</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/write">
                Start writing <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/contact">Get in touch</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
