/**
 * The INK & SOUL HTTP application: JSON API + uploaded images + (in
 * production) the built frontend. Built on Node's http, sqlite and crypto.
 * server/index.ts starts it; tests create it on a random port.
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { assertSameOrigin, sessionUser } from './auth.ts';
import { config } from './config.ts';
import { ApiError, Router, sendError, sendJson, type Ctx } from './http.ts';
import { activityRoutes } from './routes/activity.ts';
import { articleRoutes } from './routes/articles.ts';
import { authRoutes } from './routes/auth.ts';
import { miscRoutes } from './routes/misc.ts';
import { socialRoutes } from './routes/social.ts';
import { seedIfEmpty } from './seed.ts';

const router = new Router();
authRoutes(router);
articleRoutes(router);
socialRoutes(router);
miscRoutes(router);
activityRoutes(router);

if (config.seed && seedIfEmpty()) console.log('[server] Seeded sample writers and stories.');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
};

/* ------------------------------------------------------------------ */
/* Security headers                                                    */
/* ------------------------------------------------------------------ */
function baseHeaders(res: ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

/**
 * Content-Security-Policy for the app shell: scripts only from our own origin,
 * plus the one inline theme script, allowed by its exact SHA-256 hash.
 */
function buildCsp(indexHtml: string) {
  const inline = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    // Browsers normalize CRLF to LF before hashing inline scripts, so we must too.
    (m) => `'sha256-${createHash('sha256').update((m[1] ?? '').replace(/\r\n?/g, '\n')).digest('base64')}'`,
  );
  return [
    "default-src 'self'",
    `script-src 'self' ${inline.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com",
    "font-src 'self' data:", // Vite inlines very small font files as data: URLs
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
}

/* ------------------------------------------------------------------ */
/* Static files                                                        */
/* ------------------------------------------------------------------ */
function sendFile(res: ServerResponse, path: string, cache: string) {
  res.writeHead(200, {
    'Content-Type': MIME[extname(path).toLowerCase()] ?? 'application/octet-stream',
    'Content-Length': statSync(path).size,
    'Cache-Control': cache,
  });
  createReadStream(path).pipe(res);
}

const indexPath = join(config.distDir, 'index.html');
const indexHtml = config.isProduction && existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : null;
const csp = indexHtml ? buildCsp(indexHtml) : null;

function serveUpload(res: ServerResponse, name: string) {
  if (!/^[A-Za-z0-9_-]+\.(jpg|png|webp|gif)$/.test(name)) return false;
  const path = join(config.uploadsDir, name);
  if (!existsSync(path)) return false;
  sendFile(res, path, 'public, max-age=31536000, immutable');
  return true;
}

function serveApp(res: ServerResponse, pathname: string) {
  if (!indexHtml || !csp) return false;
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(config.distDir, safe);
  if (file.startsWith(config.distDir) && safe !== '/' && existsSync(file) && statSync(file).isFile()) {
    const immutable = safe.replace(/\\/g, '/').startsWith('/assets/');
    sendFile(res, file, immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate');
    return true;
  }
  if (extname(safe)) return false; // a missing asset is a real 404, not the app
  // Every other path is a page in the single-page app.
  res.writeHead(200, { 'Content-Type': MIME['.html'], 'Content-Security-Policy': csp, 'Cache-Control': 'no-cache' });
  res.end(indexHtml);
  return true;
}

/* ------------------------------------------------------------------ */
/* Request handling                                                    */
/* ------------------------------------------------------------------ */
async function handle(req: IncomingMessage, res: ServerResponse) {
  baseHeaders(res);
  const url = new URL(req.url ?? '/', 'http://localhost');
  const method = req.method ?? 'GET';

  if (url.pathname.startsWith('/api/')) {
    const ctx: Ctx = { req, res, url, params: {}, userId: null };
    try {
      if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) assertSameOrigin(req);
      ctx.userId = sessionUser(req);
      const match = router.match(method, url.pathname);
      if (match === null) throw new ApiError('not_found', 'No such API endpoint.');
      if (match === 'method_not_allowed') throw new ApiError('not_found', `${method} is not supported here.`);
      ctx.params = match.params;
      const result = await match.handler(ctx);
      if (!res.headersSent) sendJson(res, 200, result ?? { ok: true });
    } catch (error) {
      if (!res.headersSent) sendError(res, error);
    }
    return;
  }

  if (method === 'GET' || method === 'HEAD') {
    if (url.pathname.startsWith('/uploads/') && serveUpload(res, url.pathname.slice('/uploads/'.length))) return;
    if (serveApp(res, url.pathname)) return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

export function createAppServer() {
  return createServer((req, res) => {
    handle(req, res).catch((error) => {
      console.error('[server] Fatal request error:', error);
      if (!res.headersSent) res.writeHead(500).end();
    });
  });
}

export const servesFrontend = !!indexHtml;
