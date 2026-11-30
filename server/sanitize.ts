/** Server-side HTML sanitizer: DOMPurify running on a jsdom window. */
import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { SANITIZE_CONFIG } from '../src/lib/sanitize-config.ts';

const purify = createDOMPurify(new JSDOM('').window as unknown as Window & typeof globalThis);

export function sanitizeHtml(html: string): string {
  return purify.sanitize(html, SANITIZE_CONFIG);
}
