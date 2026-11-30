import { z } from 'zod';
import { normalizeUsername } from '../../src/lib/text.ts';
import { forgotPasswordSchema, loginSchema, signupSchema } from '../../src/lib/validation.ts';
import {
  createSession,
  destroySession,
  hashPassword,
  newId,
  randomToken,
  rateLimit,
  revokeAllSessions,
  sha256,
  verifyPassword,
} from '../auth.ts';
import { get, run, transaction } from '../db.ts';
import { ApiError, isHttps, readJson, requireUser, type Router } from '../http.ts';
import { sendMail } from '../mail.ts';

const RESET_MINUTES = 30;

/** Same password rules as the signup form. */
const resetSchema = z.object({ token: z.string().min(10).max(200), password: signupSchema.shape.password });

function sessionFor(userId: string) {
  const user = get<{ id: string; email: string }>('SELECT id, email FROM users WHERE id = :id', { id: userId });
  return user ? { userId: user.id, email: user.email } : null;
}

export function authRoutes(r: Router) {
  r.get('/api/session', (ctx) => ({ session: ctx.userId ? sessionFor(ctx.userId) : null }));

  r.post('/api/auth/signup', async (ctx) => {
    rateLimit(ctx.req, 'signup');
    const input = await readJson(ctx, signupSchema);
    const email = input.email.trim().toLowerCase();
    if (get('SELECT 1 FROM users WHERE email = :e', { e: email })) {
      throw new ApiError('conflict', 'An account with this email already exists. Try signing in instead.', 'email');
    }
    const passwordHash = await hashPassword(input.password);
    const id = newId('u');
    const base = normalizeUsername(input.name) || 'writer';
    let username = base;
    for (let n = 2; get('SELECT 1 FROM profiles WHERE username = :u', { u: username }); n++) username = `${base}${n}`;
    const now = new Date().toISOString();
    transaction(() => {
      run('INSERT INTO users (id, email, password_hash, created_at) VALUES (:id, :e, :h, :c)', { id, e: email, h: passwordHash, c: now });
      run('INSERT INTO profiles (id, username, name, joined_at) VALUES (:id, :u, :n, :c)', { id, u: username, n: input.name.trim(), c: now });
    });
    createSession(ctx.req, ctx.res, id);
    return { session: sessionFor(id) };
  });

  r.post('/api/auth/login', async (ctx) => {
    rateLimit(ctx.req, 'login');
    const input = await readJson(ctx, loginSchema);
    const user = get<{ id: string; password_hash: string | null }>('SELECT id, password_hash FROM users WHERE email = :e', { e: input.email.trim().toLowerCase() });
    // Same message (and same timing) for unknown email and wrong password, so accounts can't be probed.
    const ok = await verifyPassword(input.password, user?.password_hash ?? null);
    if (!user || !ok) throw new ApiError('unauthorized', 'That email and password don’t match an account.');
    createSession(ctx.req, ctx.res, user.id);
    return { session: sessionFor(user.id) };
  });

  r.post('/api/auth/logout', (ctx) => {
    destroySession(ctx.req, ctx.res);
    return { ok: true };
  });

  r.post('/api/auth/forgot', async (ctx) => {
    rateLimit(ctx.req, 'forgot');
    const { email } = await readJson(ctx, forgotPasswordSchema);
    const user = get<{ id: string; email: string }>('SELECT id, email FROM users WHERE email = :e AND password_hash IS NOT NULL', { e: email.trim().toLowerCase() });
    if (user) {
      const token = randomToken();
      run('DELETE FROM reset_tokens WHERE user_id = :u', { u: user.id });
      run('INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (:h, :u, :e)', {
        h: sha256(token),
        u: user.id,
        e: Date.now() + RESET_MINUTES * 60_000,
      });
      const origin = `${isHttps(ctx.req) ? 'https' : 'http'}://${ctx.req.headers['x-forwarded-host'] ?? ctx.req.headers.host}`;
      sendMail({
        to: user.email,
        subject: 'Reset your INK & SOUL password',
        body: `Someone asked to reset the password for this account. If it was you, open this link within ${RESET_MINUTES} minutes:\n${origin}/reset-password?token=${encodeURIComponent(token)}\n\nIf it wasn't you, you can ignore this email.`,
      });
    }
    // Always the same answer, so this endpoint can't be used to find out who has an account.
    return { ok: true };
  });

  r.post('/api/auth/reset', async (ctx) => {
    rateLimit(ctx.req, 'reset');
    const input = await readJson(ctx, resetSchema);
    const row = get<{ user_id: string; expires_at: number }>('SELECT user_id, expires_at FROM reset_tokens WHERE token_hash = :h', { h: sha256(input.token) });
    if (!row || row.expires_at < Date.now()) throw new ApiError('validation', 'This reset link has expired or was already used. Request a new one.');
    const hash = await hashPassword(input.password);
    transaction(() => {
      run('UPDATE users SET password_hash = :h WHERE id = :u', { h: hash, u: row.user_id });
      run('DELETE FROM reset_tokens WHERE user_id = :u', { u: row.user_id });
    });
    revokeAllSessions(row.user_id); // sign out everywhere after a password change
    return { ok: true };
  });

  r.get('/api/me', (ctx) => ({ session: sessionFor(requireUser(ctx)) }));
}
