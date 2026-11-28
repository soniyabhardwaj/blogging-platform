import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge class names. `clsx` handles conditionals; `tailwind-merge` resolves
 * conflicts so `cn('px-2', 'px-4')` yields `px-4` instead of both.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
