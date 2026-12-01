import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Tip } from './Tooltip';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Required: becomes the accessible name and the tooltip. */
  label: string;
  icon: ReactNode;
  size?: 'sm' | 'md';
  variant?: 'ghost' | 'secondary';
  showTooltip?: boolean;
}

export function IconButton({
  label,
  icon,
  size = 'md',
  variant = 'ghost',
  showTooltip = true,
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  const button = (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-sm text-ink transition-colors duration-150',
        'active:translate-y-px disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
        variant === 'ghost' ? 'hover:bg-accent hover:text-accent-ink' : 'border border-control hover:border-ink',
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
  return showTooltip ? <Tip label={label}>{button}</Tip> : button;
}
