import DOMPurify from 'dompurify';

/**
 * Sanitize article HTML before it is stored or rendered.
 * Only the tags our editor can produce are allowed, so a pasted <script>,
 * inline event handler, or javascript: URL can never reach a reader (XSS).
 */
const ALLOWED_TAGS = [
  'p', 'h2', 'h3', 'strong', 'em', 's', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li',
  'a', 'img', 'hr', 'br', 'figure', 'figcaption', 'span',
];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'start'];

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|blob:|data:image\/(?:png|jpe?g|webp|gif);base64,|\/)/i,
  });
}
