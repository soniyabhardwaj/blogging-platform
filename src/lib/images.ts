/**
 * Unsplash image helper. Unsplash's CDN resizes on request, so we ask for the
 * exact width we need and build a srcset for sharp images on every screen.
 */
const UNSPLASH = 'https://images.unsplash.com/';

export function isUnsplash(url: string | null | undefined): url is string {
  return !!url && url.startsWith(UNSPLASH);
}

export function sizedImage(url: string, width: number, height?: number): string {
  if (!isUnsplash(url)) return url;
  const u = new URL(url);
  u.searchParams.set('w', String(width));
  if (height) {
    u.searchParams.set('h', String(height));
    u.searchParams.set('fit', 'crop');
  }
  u.searchParams.set('q', '72');
  u.searchParams.set('auto', 'format');
  return u.toString();
}

export function imageSrcSet(url: string, widths: number[], ratio?: number): string | undefined {
  if (!isUnsplash(url)) return undefined;
  return widths
    .map((w) => `${sizedImage(url, w, ratio ? Math.round(w / ratio) : undefined)} ${w}w`)
    .join(', ');
}

export function unsplash(id: string): string {
  return `${UNSPLASH}photo-${id}`;
}
