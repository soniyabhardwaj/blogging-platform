/**
 * Only allow redirects to paths on this site. Prevents "open redirect" attacks
 * like /login?next=https://evil.example where we'd forward users off-site.
 * Protocol-relative URLs ("//evil.example") and backslash tricks ("/\evil") are rejected too.
 */
export function safeRedirect(next: string | null | undefined, fallback = '/'): string {
  if (!next) return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
