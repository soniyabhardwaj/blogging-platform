import { normalizeUsername } from '@/lib/validation';
import type { Session } from '@/types/domain';
import { AppError } from '../errors';
import type { AuthService } from '../types';
import {
  getState,
  hashPassword,
  latency,
  maybeFail,
  mutate,
  onSessionChange,
  randomId,
  readSession,
  writeSession,
} from './db';

/**
 * Demo auth: accounts live in this browser only. Passwords are salted and
 * hashed so they are never stored as plain text, but this is NOT a substitute
 * for real authentication. Live mode uses Supabase Auth.
 */
export const demoAuthService: AuthService = {
  async getSession() {
    const session = readSession();
    if (!session) return null;
    // Make sure the account still exists (e.g. after "Reset demo data").
    const s = await getState();
    if (!s.users.some((u) => u.id === session.userId)) {
      writeSession(null);
      return null;
    }
    return session;
  },

  onAuthChange(listener) {
    return onSessionChange(listener);
  },

  async signUp({ name, email, password }) {
    await latency(350, 650);
    maybeFail('auth');
    const normalizedEmail = email.trim().toLowerCase();
    const salt = randomId('salt');
    const passwordHash = await hashPassword(password, salt);

    const session = await mutate<Session>((s) => {
      if (s.users.some((u) => u.email === normalizedEmail)) {
        throw new AppError('conflict', 'An account with this email already exists. Try signing in instead.', 'email');
      }
      const id = randomId('u');
      // Derive a unique username from the name, e.g. "Ada Lovelace" → "adalovelace".
      const base = normalizeUsername(name) || 'writer';
      let username = base;
      let n = 2;
      while (s.profiles.some((p) => p.username === username)) username = `${base}${n++}`;

      s.users.push({ id, email: normalizedEmail, salt, passwordHash });
      s.profiles.push({
        id,
        username,
        name: name.trim(),
        headline: '',
        bio: '',
        avatarUrl: null,
        links: {},
        joinedAt: new Date().toISOString(),
        baseFollowers: 0,
      });
      return { userId: id, email: normalizedEmail };
    });
    writeSession(session);
    return session;
  },

  async signIn({ email, password }) {
    await latency(350, 650);
    maybeFail('auth');
    const s = await getState();
    const user = s.users.find((u) => u.email === email.trim().toLowerCase());
    // Same message for unknown email and wrong password, so attackers can't probe for accounts.
    const invalid = new AppError('unauthorized', 'That email and password don’t match an account.');
    if (!user) throw invalid;
    if ((await hashPassword(password, user.salt)) !== user.passwordHash) throw invalid;
    const session = { userId: user.id, email: user.email };
    writeSession(session);
    return session;
  },

  async signOut() {
    await latency(80, 160);
    writeSession(null);
  },

  async requestPasswordReset(email) {
    await latency(400, 700);
    const s = await getState();
    const user = s.users.find((u) => u.email === email.trim().toLowerCase());
    if (!user) return {};
    const token = randomId('reset');
    await mutate((d) => {
      d.resetTokens = d.resetTokens.filter((t) => t.userId !== user.id);
      d.resetTokens.push({ token, userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 });
    });
    return { demoResetLink: `/reset-password?token=${encodeURIComponent(token)}` };
  },

  async resetPassword({ token, password }) {
    await latency(300, 600);
    const salt = randomId('salt');
    const passwordHash = await hashPassword(password, salt);
    await mutate((s) => {
      const entry = s.resetTokens.find((t) => t.token === token);
      if (!entry || entry.expiresAt < Date.now()) {
        throw new AppError('validation', 'This reset link has expired. Request a new one.');
      }
      const user = s.users.find((u) => u.id === entry.userId);
      if (!user) throw new AppError('not_found', 'Account not found.');
      user.salt = salt;
      user.passwordHash = passwordHash;
      s.resetTokens = s.resetTokens.filter((t) => t.token !== token);
    });
  },
};
