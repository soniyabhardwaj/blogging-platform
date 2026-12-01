import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';

interface SectionMastheadProps {
  number?: string;
  label: string;
  /** Optional larger heading under the label. */
  title?: ReactNode;
  link?: { to: string; label: string };
  id?: string;
  className?: string;
}

/**
 * Editorial section header: "No. 02 · Trending this week" hanging from a 2px ink rule on a peach tab.
 * The label is the section's real <h2>; the number is decorative.
 */
export function SectionMasthead({ number, label, title, link, id, className }: SectionMastheadProps) {
  return (
    <header className={cn('mb-8 border-t-2 border-ink pt-0', className)}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={id} className="eyebrow -mt-px inline-block bg-accent px-3 py-1.5 text-accent-ink">
          {number && (
            <span aria-hidden="true">
              No. {number}
              <span className="mx-2">·</span>
            </span>
          )}
          {label}
        </h2>
        {link && (
          <Link
            to={link.to}
            className="group mt-1.5 inline-flex items-center gap-1.5 font-sans text-[0.8125rem] font-medium text-ink-muted transition-colors hover:text-accent-text"
          >
            {link.label}
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
      </div>
      {title && <p className="mt-3 max-w-2xl font-serif text-headline-l font-medium text-ink">{title}</p>}
    </header>
  );
}
