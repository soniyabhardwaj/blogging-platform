/**
 * Authentication & request security.
 *
 * - Passwords: scrypt (memory-hard) with a random salt per user, compared in
 *   constant time. Plain passwords are never stored or logged.
 * - Sessions: 256-bit random token in an httpOnly, SameSite=Lax cookie that
 *   JavaScript can't read. Only its SHA-256 hash is stored, so a leaked
 *   database can't be used to hijack sessions.
 * - CSRF: SameSite=Lax cookies + JSON-only mutations + an Origin check.
 * - Brute force: per-IP rate limit on login, signup and password reset.
 */
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { promisify } from 'node:util';
import { config } from './config.ts';
import { get, run } from './db.ts';
import { ApiError, clientIp, isHttps, readCookie } from './http.ts';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };
export const SESSION_COOKIE = 'ias_session';

/* ------------------------------------------------------------------ */
/* Passwords                                                           */
/* ------------------------------------------------------------------ */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), key.toString('base64')].join('$');
}

// Used when an email doesn't exist, so a login attempt takes the same time either way.
const DUMMY_HASH = await hashPassword(randomBytes(12).toString('hex'));

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const [algo, N, r, p, saltB64, keyB64] = (stored ?? DUMMY_HASH).split('$');
  if (algo !== 'scrypt' || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, 'base64');
  const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, { N: Number(N), r: Number(r), p: Number(p) });
  return stored !== null && timingSafeEqual(actual, expected);
}

/* ------------------------------------------------------------------ */
/* Tokens & sessions                                                   */
/* ------------------------------------------------------------------ */
export const randomToken = () => randomBytes(32).toString('base64url');
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export const newId = (prefix: string) => `${prefix}-${randomBytes(9).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '0')}`;

export function createSession(req: IncomingMessage, res: ServerResponse, userId: string) {
  const token = randomToken();
  const maxAge = config.sessionDays * 24 * 60 * 60;
  run('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (:h, :u, :c, :e)', {
    h: sha256(token),
    u: userId,
    c: new Date().toISOString(),
    e: Date.now() + maxAge * 1000,
  });
  setSessionCookie(req, res, token, maxAge);
}

function setSessionCookie(req: IncomingMessage, res: ServerResponse, value: string, maxAge: number) {
  const parts = [`${SESSION_COOKIE}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`];
  if (isHttps(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function destroySession(req: IncomingMessage, res: ServerResponse) {
  const token = readCookie(req, SESSION_COOKIE);
  if (token) run('DELETE FROM sessions WHERE token_hash = :h', { h: sha256(token) });
  setSessionCookie(req, res, '', 0);
}

/** Resolve the signed-in user from the session cookie (or null). */
export function sessionUser(req: IncomingMessage): string | null {
  const token = readCookie(req, SESSION_COOKIE);
  if (!token || token.length > 100) return null;
  const row = get<{ user_id: string; expires_at: number }>('SELECT user_id, expires_at FROM sessions WHERE token_hash = :h', { h: sha256(token) });
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    run('DELETE FROM sessions WHERE token_hash = :h', { h: sha256(token) });
    return null;
  }
  return row.user_id;
}

export function revokeAllSessions(userId: string) {
  run('DELETE FROM sessions WHERE user_id = :u', { u: userId });
}

/* ------------------------------------------------------------------ */
/* CSRF: reject state-changing requests from other websites            */
/* ------------------------------------------------------------------ */
export function assertSameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin;
  if (!origin) return; // same-origin fetches from older browsers may omit it; SameSite=Lax still protects
  const host = req.headers['x-forwarded-host'] ?? req.headers.host;
  try {
    if (new URL(origin).host === host) return;
  } catch {
    // fall through
  }
  throw new ApiError('forbidden', 'Cross-site requests are not allowed.');
}

/* ------------------------------------------------------------------ */
/* Rate limiting (in memory, per IP)                                   */
/* ------------------------------------------------------------------ */
const WINDOW_MS = 15 * 60 * 1000;
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(req: IncomingMessage, action: string) {
  const key = `${action}:${clientIp(req)}`;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  bucket.count += 1;
  if (bucket.count > config.authRateLimit) {
    const minutes = Math.ceil((bucket.resetAt - now) / 60000);
    throw new ApiError('rate_limited', `Too many attempts. Please wait ${minutes} minute${minutes === 1 ? '' : 's'} and try again.`);
  }
}
