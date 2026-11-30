/**
 * The HTML allow-list for story content, shared by the browser (render time)
 * and the server (save time). Only tags our editor can produce are allowed,
 * so a pasted <script>, inline event handler or javascript: URL never survives.
 */
export const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'h2', 'h3', 'strong', 'em', 's', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li',
    'a', 'img', 'hr', 'br', 'figure', 'figcaption', 'span',
  ],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'start'],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|data:image\/(?:png|jpe?g|webp|gif);base64,|\/)/i,
};
