import { describe, expect, it } from 'vitest';
import { safeRedirect } from '../safeRedirect';
import { sanitizeHtml } from '../sanitize';
import { countWords, excerptFrom, htmlToText, normalizeTag, normalizeUsername, readingMinutes, slugify } from '../text';
import { contactSchema, signupSchema } from '../validation';

describe('text helpers', () => {
  it('strips HTML and counts words', () => {
    const text = htmlToText('<p>Hello <strong>world</strong></p><script>alert(1)</script>');
    expect(text).toBe('Hello world');
    expect(countWords(text)).toBe(2);
  });

  it('estimates reading time with a one-minute minimum', () => {
    expect(readingMinutes(0)).toBe(1);
    expect(readingMinutes(460)).toBe(2);
  });

  it('builds excerpts on word boundaries', () => {
    expect(excerptFrom('one two three four', 9)).toBe('one two…');
  });

  it('slugifies titles, including accents and punctuation', () => {
    expect(slugify('Deep Work Doesn’t Need a Cabin!')).toBe('deep-work-doesnt-need-a-cabin');
    expect(slugify('Café Révolution')).toBe('cafe-revolution');
  });

  it('normalizes tags and usernames', () => {
    expect(normalizeTag('  #Design Systems ')).toBe('design-systems');
    expect(normalizeUsername('Inès Carvalho!')).toBe('inescarvalho');
  });
});

describe('safeRedirect', () => {
  it('allows same-site paths and blocks everything else', () => {
    expect(safeRedirect('/saved?x=1')).toBe('/saved?x=1');
    expect(safeRedirect('https://evil.example')).toBe('/');
    expect(safeRedirect('//evil.example')).toBe('/');
    expect(safeRedirect('/\\evil.example')).toBe('/');
    expect(safeRedirect(null, '/home')).toBe('/home');
  });
});

describe('sanitizeHtml', () => {
  it('removes scripts, event handlers and javascript: links', () => {
    const dirty = '<p onclick="steal()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)>';
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toMatch(/script|onclick|onerror|javascript:/i);
    expect(clean).toContain('<p>Hi</p>');
  });

  it('keeps the formatting the editor produces', () => {
    const html = '<h2>Title</h2><blockquote><p>Quote</p></blockquote><pre><code class="language-ts">const a = 1;</code></pre>';
    expect(sanitizeHtml(html)).toBe(html);
  });
});

describe('validation schemas', () => {
  it('requires a strong-enough password on signup', () => {
    expect(signupSchema.safeParse({ name: 'Ada', email: 'ada@example.com', password: 'password' }).success).toBe(false);
    expect(signupSchema.safeParse({ name: 'Ada', email: 'ada@example.com', password: 'password1' }).success).toBe(true);
  });

  it('rejects short contact messages', () => {
    const result = contactSchema.safeParse({ name: 'Sam', email: 'sam@example.com', topic: 'general', message: 'too short' });
    expect(result.success).toBe(false);
  });
});
