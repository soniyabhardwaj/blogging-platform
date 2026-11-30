import { useState } from 'react';
import { cn } from '@/lib/cn';
import { imageSrcSet, sizedImage } from '@/lib/images';

interface CoverImageProps {
  src: string | null | undefined;
  alt: string;
  /** Width / height, e.g. 3/2. Reserves space so the page never jumps (CLS). */
  ratio?: number;
  /** Candidate widths for srcset. */
  widths?: number[];
  sizes?: string;
  /** Load immediately (above-the-fold hero images). */
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Shown on the typographic fallback if there is no image or it fails. */
  fallbackLabel?: string;
}

/**
 * Responsive, lazy-loaded image with a typographic fallback, so a missing or
 * broken image never leaves a hole in the layout.
 */
export function CoverImage({
  src,
  alt,
  ratio = 3 / 2,
  widths = [480, 800, 1200],
  sizes = '100vw',
  priority = false,
  className,
  imgClassName,
  fallbackLabel,
}: CoverImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const largest = widths[widths.length - 1] ?? 1200;

  return (
    <div
      className={cn('relative overflow-hidden bg-paper-sunken', className)}
      style={{ aspectRatio: String(ratio) }}
    >
      {src && !failed ? (
        <img
          src={sizedImage(src, largest, Math.round(largest / ratio))}
          srcSet={imageSrcSet(src, widths, ratio)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out-soft',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      ) : (
        <div
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(135deg,var(--paper-sunken),var(--rule))] p-5"
        >
          <span className="eyebrow text-ink-muted">{fallbackLabel ?? 'INK & SOUL'}</span>
          <span className="mt-2 block h-px w-10 bg-accent" />
        </div>
      )}
    </div>
  );
}
