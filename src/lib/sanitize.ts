import DOMPurify from 'dompurify';
import { SANITIZE_CONFIG } from './sanitize-config.ts';

/**
 * Sanitize story HTML before rendering it. The server sanitizes on save as
 * well (defence in depth), using the same allow-list.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}
