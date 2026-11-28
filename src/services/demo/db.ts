/**
 * Demo storage engine.
 *
 * Holds the whole demo dataset in memory and persists it to localStorage after
 * every write. This is deliberately simple: it lets the full product work in a
 * browser with no backend, and it is clearly labelled "Demo mode" in the UI.
 */
import {
  SEED_ARTICLES,
  SEED_BOOKMARKS,
  SEED_COMMENTS,
  SEED_FOLLOWS,
  SEED_LIKES,
  SEED_WRITERS,
  DEMO_ACCOUNT,
} from '@/content';
import { unsplash } from '@/lib/images';
import { countWords, excerptFrom, htmlToText, readingMinutes } from '@/lib/text';
import type { Article, Comment, ContactMessage, Profile, Session } from '@/types/domain';
import { AppError } from '../errors';

const DB_KEY = 'inkspace:v1:db';
const SESSION_KEY = 'inkspace:v1:session';
const SCHEMA_VERSION = 3;

export interface StoredProfile extends Omit<Profile, 'followersCount' | 'followingCount'> {
  baseFollowers: number;
}

export interface DemoUser {
  id: string;
  email: string;
  salt: string;
  passwordHash: string;
}

export interface DemoState {
  version: number;
  users: DemoUser[];
  profiles: StoredProfile[];
  articles: Article[];
  comments: Comment[];
  likes: Array<{ userId: string; articleId: string; createdAt: string }>;
  bookmarks: Array<{ userId: string; articleId: string; savedAt: string }>;
  follows: Array<{ followerId: string; followingId: string; createdAt: string }>;
  newsletter: Array<{ email: string; createdAt: string }>;
  messages: Array<ContactMessage & { id: string; createdAt: string }>;
  resetTokens: Array<{ token: string; userId: string; expiresAt: number }>;
}

/* ------------------------------------------------------------------ */
/* Password hashing (Web Crypto). Not real security, see README.       */
/* ------------------------------------------------------------------ */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `${prefix}-${Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 12)}`;
}

/* ------------------------------------------------------------------ */
/* Seeding                                                             */
/* ------------------------------------------------------------------ */
export function deriveArticleFields(html: string) {
  const text = htmlToText(html);
  const wordCount = countWords(text);
  return { wordCount, readingMinutes: readingMinutes(wordCount), excerpt: excerptFrom(text, 200) };
}

function buildSeedArticles(): Article[] {
  return SEED_ARTICLES.map((seed) => {
    const derived = deriveArticleFields(seed.html);
    const commentsCount = SEED_COMMENTS.filter((c) => c.articleId === seed.id).length;
    return {
      id: seed.id,
      slug: seed.slug,
      title: seed.title,
      subtitle: seed.subtitle,
      content: seed.html.trim(),
      excerpt: derived.excerpt,
      coverUrl: unsplash(seed.cover),
      coverAlt: seed.coverAlt,
      topic: seed.topic,
      tags: seed.tags,
      authorId: seed.authorId,
      status: 'published',
      featured: !!seed.featured,
      createdAt: seed.publishedAt,
      updatedAt: seed.publishedAt,
      publishedAt: seed.publishedAt,
      wordCount: derived.wordCount,
      readingMinutes: derived.readingMinutes,
      likesCount: seed.likes,
      commentsCount,
      viewsCount: seed.views,
      seoTitle: '',
      seoDescription: '',
    };
  });
}

async function buildSeedState(): Promise<DemoState> {
  const salt = 'demo-salt';
  return {
    version: SCHEMA_VERSION,
    users: [
      {
        id: DEMO_ACCOUNT.userId,
        email: DEMO_ACCOUNT.email,
        salt,
        passwordHash: await hashPassword(DEMO_ACCOUNT.password, salt),
      },
    ],
    profiles: SEED_WRITERS.map((w) => ({ ...w })),
    articles: buildSeedArticles(),
    comments: SEED_COMMENTS.map((c) => ({ ...c, editedAt: null, deleted: false })),
    likes: SEED_LIKES.map(([userId, articleId]) => ({ userId, articleId, createdAt: '2026-11-20T00:00:00.000Z' })),
    bookmarks: SEED_BOOKMARKS.map(([userId, articleId, savedAt]) => ({ userId, articleId, savedAt })),
    follows: SEED_FOLLOWS.map(([followerId, followingId]) => ({
      followerId,
      followingId,
      createdAt: '2026-10-01T00:00:00.000Z',
    })),
    newsletter: [],
    messages: [],
    resetTokens: [],
  };
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */
let state: DemoState | null = null;
let loading: Promise<DemoState> | null = null;
const changeListeners = new Set<() => void>();
const sessionListeners = new Set<(s: Session | null) => void>();

function readStorage(): DemoState | null {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    return parsed.version === SCHEMA_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

function persist(next: DemoState) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(next));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new AppError('quota', 'Your browser storage is full. Try a smaller image, or reset demo data in Settings.');
    }
    throw error;
  }
}

export async function getState(): Promise<DemoState> {
  if (state) return state;
  if (!loading) {
    loading = (async () => {
      const stored = readStorage();
      if (stored) return stored;
      const seeded = await buildSeedState();
      persist(seeded);
      return seeded;
    })();
  }
  state = await loading;
  return state;
}

/**
 * Apply a change. The mutation runs on a draft copy and only replaces the
 * live state if persisting succeeds, so a full disk never leaves half-saved data.
 */
export async function mutate<T>(fn: (draft: DemoState) => T): Promise<T> {
  const current = await getState();
  const draft = structuredClone(current);
  const result = fn(draft);
  persist(draft);
  state = draft;
  return result;
}

export async function resetState(): Promise<void> {
  const seeded = await buildSeedState();
  persist(seeded);
  state = seeded;
  changeListeners.forEach((l) => l());
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */
export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function writeSession(session: Session | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  sessionListeners.forEach((l) => l(session));
}

export function onSessionChange(listener: (s: Session | null) => void) {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

export function onExternalChange(listener: () => void) {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

/** Keep multiple tabs in sync: another tab wrote, so reload and notify. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === DB_KEY) {
      state = readStorage();
      loading = null;
      changeListeners.forEach((l) => l());
    }
    if (event.key === SESSION_KEY) {
      sessionListeners.forEach((l) => l(readSession()));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Helpers shared by demo services                                     */
/* ------------------------------------------------------------------ */

/** Simulated network latency so loading states are real and testable. */
export function latency(min = 120, max = 380): Promise<void> {
  if (import.meta.env.MODE === 'test') return Promise.resolve();
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Dev-only failure injection: open any page with ?demoFail=comments (or
 * articles, likes, auth…) to make that service throw and test error UI.
 */
export function maybeFail(scope: string) {
  if (!import.meta.env.DEV || typeof window === 'undefined') return;
  const param = new URLSearchParams(window.location.search).get('demoFail');
  if (param && (param === scope || param === 'all')) {
    throw new AppError('network', `Simulated failure for "${scope}" (demoFail is on).`);
  }
}

export function requireSession(): Session {
  const session = readSession();
  if (!session) throw new AppError('unauthorized', 'Please sign in to continue.');
  return session;
}

export function toProfile(stored: StoredProfile, s: DemoState): Profile {
  const { baseFollowers, ...rest } = stored;
  return {
    ...rest,
    followersCount: baseFollowers + s.follows.filter((f) => f.followingId === stored.id).length,
    followingCount: s.follows.filter((f) => f.followerId === stored.id).length,
  };
}

export function findProfile(s: DemoState, id: string): Profile {
  const stored = s.profiles.find((p) => p.id === id);
  if (!stored) throw new AppError('not_found', 'Profile not found.');
  return toProfile(stored, s);
}
