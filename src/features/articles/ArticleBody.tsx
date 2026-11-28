import { useEffect, useMemo, useRef } from 'react';
import { cn } from '@/lib/cn';
import { sanitizeHtml } from '@/lib/sanitize';

/**
 * Renders story HTML. The HTML is sanitized again at render time (defence in
 * depth), then code blocks are syntax-highlighted. highlight.js is loaded only
 * when a story actually contains code, so most readers never download it.
 */
export function ArticleBody({ html, dropCap = true, className }: { html: string; dropCap?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const safe = useMemo(() => sanitizeHtml(html), [html]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Open external links in a new tab, safely.
    el.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
      if (a.host !== window.location.host) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
    el.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
      img.loading = 'lazy';
      img.decoding = 'async';
    });

    const blocks = el.querySelectorAll<HTMLElement>('pre code');
    if (blocks.length === 0) return;
    let cancelled = false;
    void import('@/lib/highlight').then(({ highlightAll }) => {
      if (!cancelled) highlightAll(blocks);
    });
    return () => {
      cancelled = true;
    };
  }, [safe]);

  return (
    <div
      ref={ref}
      className={cn('prose-ink', dropCap && 'has-dropcap', className)}
      // Safe: `safe` has been through DOMPurify with a strict allow-list.
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
