import { Link } from 'react-router';
import { cn } from '@/lib/cn';

/** Wordmark: serif small caps with a single vermilion ink dot. */
export function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'xl' }) {
  return (
    <Link
      to="/"
      aria-label="INKSPACE home"
      className={cn(
        'inline-flex items-baseline font-serif font-semibold tracking-[0.14em] text-ink',
        size === 'md' ? 'text-[1.18rem]' : 'text-[clamp(3rem,12vw,9rem)] leading-none tracking-[0.06em]',
        className,
      )}
    >
      INKSPACE
      <span
        aria-hidden="true"
        className={cn('ml-0.5 inline-block rounded-full bg-accent', size === 'md' ? 'h-1.5 w-1.5' : 'h-[0.12em] w-[0.12em]')}
      />
    </Link>
  );
}
