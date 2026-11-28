import { useState } from 'react';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/text';

const sizes = {
  xs: 'h-6 w-6 text-[0.625rem]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl md:h-28 md:w-28',
} as const;

interface AvatarProps {
  name: string;
  src: string | null | undefined;
  size?: keyof typeof sizes;
  className?: string;
  /** Use "" when the person's name is already shown next to the avatar. */
  alt?: string;
}

/** Photo avatar that falls back to serif initials if the image is missing or fails. */
export function Avatar({ name, src, size = 'md', className, alt }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = !!src && !failed;
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-paper-sunken font-serif font-medium text-ink-muted ring-1 ring-rule',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-label={alt === '' ? undefined : name} role={alt === '' ? undefined : 'img'}>
          {initials(name)}
        </span>
      )}
    </span>
  );
}
