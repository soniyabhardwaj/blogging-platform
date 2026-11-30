import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { contactSchema, newsletterSchema } from '../../src/lib/validation.ts';
import { newId, randomToken } from '../auth.ts';
import { config } from '../config.ts';
import { all, get, run } from '../db.ts';
import { ApiError, readBody, readJson, requireUser, type Router } from '../http.ts';

/** Identify real image files by their first bytes, never by the claimed type or name. */
function detectImage(buf: Buffer): 'jpg' | 'png' | 'webp' | 'gif' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif';
  return null;
}

export function miscRoutes(r: Router) {
  /** Image upload: signed-in users only, real images only, 8 MB max, random file names. */
  r.post('/api/uploads', async (ctx) => {
    requireUser(ctx);
    const type = ctx.req.headers['content-type'] ?? '';
    if (!type.startsWith('image/')) throw new ApiError('validation', 'Please choose an image file (JPG, PNG, WebP or GIF).');
    const body = await readBody(ctx.req, config.maxUploadBytes);
    const ext = detectImage(body);
    if (!ext) throw new ApiError('validation', 'That file isn’t a supported image (JPG, PNG, WebP or GIF).');
    const name = `${randomToken()}.${ext}`;
    await mkdir(config.uploadsDir, { recursive: true });
    await writeFile(join(config.uploadsDir, name), body);
    return { url: `/uploads/${name}` };
  });

  r.post('/api/newsletter', async (ctx) => {
    const { email } = await readJson(ctx, newsletterSchema);
    const normalized = email.trim().toLowerCase();
    if (get('SELECT 1 FROM newsletter WHERE email = :e', { e: normalized })) return { status: 'already_subscribed' };
    run('INSERT INTO newsletter (email, created_at) VALUES (:e, :c)', { e: normalized, c: new Date().toISOString() });
    return { status: 'subscribed' };
  });

  r.post('/api/contact', async (ctx) => {
    const input = await readJson(ctx, contactSchema);
    run('INSERT INTO messages (id, name, email, topic, message, created_at) VALUES (:id, :n, :e, :t, :m, :c)', {
      id: newId('m'),
      n: input.name.trim(),
      e: input.email.trim().toLowerCase(),
      t: input.topic,
      m: input.message.trim(),
      c: new Date().toISOString(),
    });
    return { ok: true };
  });

  /** Development/test only (ENABLE_DEV_OUTBOX=1): read emails that would have been sent. */
  if (config.devOutbox) {
    r.get('/api/dev/outbox', () => ({ items: all('SELECT * FROM outbox ORDER BY id DESC LIMIT 50') }));
  }
}
