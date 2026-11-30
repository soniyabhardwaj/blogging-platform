import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge resolves conflicting classes (`px-2 px-4` → `px-4`). It must
 * know our custom type scale, otherwise `text-headline-xl` could be mistaken
 * for a colour and dropped when combined with `text-ink`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'headline-xl', 'headline-l', 'headline-m', 'headline-s', 'standfirst', 'eyebrow'],
    },
  },
});

/** Merge class names: `clsx` handles conditionals, tailwind-merge resolves conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
