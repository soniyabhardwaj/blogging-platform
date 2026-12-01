import { Link } from 'react-router';
import { cn } from '@/lib/cn';

/**
 * Wordmark: "INK & SOUL" in spaced serif capitals, with the ampersand set in
 * italic on a peach block: the one flourish that joins craft (ink) and voice (soul).
 */
export function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'xl' }) {
  return (
    <Link
      to="/"
      aria-label="INK & SOUL home"
      className={cn(
        'inline-flex items-baseline font-serif font-semibold whitespace-nowrap text-ink',
        size === 'md' ? 'text-[1.12rem] tracking-[0.16em]' : 'text-[clamp(3rem,12vw,9rem)] leading-none tracking-[0.06em]',
        className,
      )}
    >
      <span aria-hidden="true">INK</span>
      <span
        aria-hidden="true"
        className={cn(
          'bg-accent font-normal tracking-normal text-accent-ink italic',
          size === 'md' ? 'mx-[0.35em] px-[0.28em] text-[1.1em] leading-[1.15]' : 'mx-[0.15em] px-[0.12em]',
        )}
      >
        &amp;
      </span>
      <span aria-hidden="true">SOUL</span>
    </Link>
  );
}
