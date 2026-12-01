import { cn } from '@/lib/cn';

/** Shared button styles, also used to style links that look like buttons. */
export type ButtonVariant = 'primary' | 'solid' | 'secondary' | 'ghost' | 'accent' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans font-medium select-none ' +
  'transition-[background-color,color,border-color,transform,box-shadow] duration-150 ease-out-soft ' +
  'disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40';

const variants: Record<ButtonVariant, string> = {
  primary: 'border border-ink bg-accent text-accent-ink hover:bg-accent-hover hover:shadow-[2px_2px_0_var(--ink)] hover:-translate-x-px hover:-translate-y-px active:translate-x-0 active:translate-y-0 active:shadow-none',
  solid: 'bg-ink text-paper hover:bg-ink/85',
  secondary: 'border border-ink text-ink hover:bg-accent-soft',
  ghost: 'text-ink hover:bg-accent hover:text-accent-ink',
  accent: 'border border-ink bg-accent text-accent-ink hover:bg-accent-hover',
  danger: 'bg-danger text-paper hover:bg-danger/85',
  link: 'h-auto px-0 text-ink underline decoration-accent-text decoration-1 underline-offset-4 hover:text-accent-text',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[0.8125rem]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[0.9375rem]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], variant !== 'link' && sizes[size], className);
}
