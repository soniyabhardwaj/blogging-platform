/**
 * A deliberately small HTTP toolkit on top of node:http: routing, JSON
 * bodies, cookies and typed errors. No framework dependency needed.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ZodType } from 'zod';
import { config } from './config.ts';

export type ErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'conflict'
  | 'rate_limited'
  | 'payload_too_large'
  | 'unknown';

const STATUS: Record<ErrorCode, number> = {
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  validation: 422,
  conflict: 409,
  rate_limited: 429,
  payload_too_large: 413,
  unknown: 500,
};

/** Thrown anywhere in a handler; turned into a JSON error response. */
export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly field: string | undefined;
  constructor(code: ErrorCode, message: string, field?: string) {
    super(message);
    this.code = code;
    this.field = field;
  }
}

export interface Ctx {
  req: IncomingMessage;
  res: ServerResponse;
  url: URL;
  params: Record<string, string>;
  /** Set by the auth layer when a valid session cookie is present. */
  userId: string | null;
}

type Handler = (ctx: Ctx) => unknown | Promise<unknown>;
interface Route {
  method: string;
  pattern: RegExp;
  keys: string[];
  handler: Handler;
}

export class Router {
  private routes: Route[] = [];

  add(method: string, path: string, handler: Handler) {
    const keys: string[] = [];
    const pattern = new RegExp(
      '^' +
        path.replace(/:([a-zA-Z]+)/g, (_m, key: string) => {
          keys.push(key);
          return '([^/]+)';
        }) +
        '$',
    );
    this.routes.push({ method, pattern, keys, handler });
  }

  get = (path: string, h: Handler) => this.add('GET', path, h);
  post = (path: string, h: Handler) => this.add('POST', path, h);
  put = (path: string, h: Handler) => this.add('PUT', path, h);
  patch = (path: string, h: Handler) => this.add('PATCH', path, h);
  delete = (path: string, h: Handler) => this.add('DELETE', path, h);

  match(method: string, pathname: string) {
    let pathMatched = false;
    for (const route of this.routes) {
      const m = route.pattern.exec(pathname);
      if (!m) continue;
      pathMatched = true;
      if (route.method !== method) continue;
      const params: Record<string, string> = {};
      route.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1] ?? '')));
      return { handler: route.handler, params };
    }
    return pathMatched ? 'method_not_allowed' : null;
  }
}

/* ------------------------------------------------------------------ */
/* Responses                                                           */
/* ------------------------------------------------------------------ */
export function sendJson(res: ServerResponse, status: number, body: unknown) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
    'Cache-Control': 'no-store',
  });
  res.end(data);
}

export function sendError(res: ServerResponse, error: unknown) {
  if (error instanceof ApiError) {
    sendJson(res, STATUS[error.code], { error: { code: error.code, message: error.message, field: error.field } });
    return;
  }
  console.error('[server] Unexpected error:', error);
  sendJson(res, 500, { error: { code: 'unknown', message: 'Something went wrong on our side. Please try again.' } });
}

/* ------------------------------------------------------------------ */
/* Request bodies                                                      */
/* ------------------------------------------------------------------ */
export async function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const declared = Number(req.headers['content-length'] ?? 0);
  if (declared > limit) throw new ApiError('payload_too_large', 'That request is too large.');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > limit) throw new ApiError('payload_too_large', 'That request is too large.');
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks);
}

/**
 * Parse and validate a JSON body with a Zod schema: the same schemas the
 * browser uses for its forms, so client and server rules can't drift apart.
 */
export async function readJson<T>(ctx: Ctx, schema: ZodType<T>): Promise<T> {
  const type = ctx.req.headers['content-type'] ?? '';
  if (!type.includes('application/json')) throw new ApiError('validation', 'Expected a JSON request body.');
  let raw: unknown;
  try {
    raw = JSON.parse((await readBody(ctx.req, config.maxJsonBytes)).toString('utf8') || '{}');
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('validation', 'The request body is not valid JSON.');
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new ApiError('validation', issue?.message ?? 'Invalid request.', issue?.path[0]?.toString());
  }
  return parsed.data;
}

/* ------------------------------------------------------------------ */
/* Cookies                                                             */
/* ------------------------------------------------------------------ */
export function readCookie(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function isHttps(req: IncomingMessage) {
  return req.headers['x-forwarded-proto'] === 'https' || ('encrypted' in req.socket && !!req.socket.encrypted);
}

export function clientIp(req: IncomingMessage) {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0];
  return first?.trim() || req.socket.remoteAddress || 'unknown';
}

export function requireUser(ctx: Ctx): string {
  if (!ctx.userId) throw new ApiError('unauthorized', 'Please sign in to continue.');
  return ctx.userId;
}

export function intParam(url: URL, name: string, fallback: number, max = 50) {
  const n = Number(url.searchParams.get(name));
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : fallback;
}
