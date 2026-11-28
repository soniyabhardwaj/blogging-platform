import { Slot } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans font-medium select-none ' +
  'transition-[background-color,color,border-color,transform,box-shadow] duration-150 ease-out-soft ' +
  'active:translate-y-px disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-paper hover:bg-ink/85',
  secondary: 'border border-rule-strong text-ink hover:border-ink hover:bg-paper-raised',
  ghost: 'text-ink hover:bg-ink/[0.06]',
  accent: 'bg-accent text-accent-ink hover:bg-accent-hover',
  danger: 'bg-danger text-paper hover:bg-danger/85',
  link: 'h-auto px-0 text-ink underline decoration-accent decoration-1 underline-offset-4 hover:text-accent',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[0.8125rem]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[0.9375rem]',
};

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  /** Render the child element (e.g. a router <Link>) with button styles. */
  asChild?: boolean;
}

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], variant !== 'link' && sizes[size], className);
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  asChild = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = buttonClasses(variant, size, className);

  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size={size === 'lg' ? 18 : 16} /> : leftIcon}
      {children}
    </button>
  );
}
