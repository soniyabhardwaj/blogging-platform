/**
 * Tiny fetch wrapper for the INK & SOUL API. Sends the session cookie,
 * speaks JSON, and turns every failure into an AppError the UI understands.
 */
import { AppError, type AppErrorCode } from '../errors';

const KNOWN: AppErrorCode[] = ['unauthorized', 'forbidden', 'not_found', 'validation', 'conflict', 'quota', 'network', 'unknown'];

interface ErrorBody {
  error?: { code?: string; message?: string; field?: string };
}

export async function api<T>(method: string, path: string, body?: unknown, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    const isRaw = body instanceof Blob;
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': isRaw ? body.type : 'application/json' },
      body: body === undefined ? undefined : isRaw ? body : JSON.stringify(body),
      ...init,
    });
  } catch {
    throw new AppError('network', 'We couldn’t reach INK & SOUL. Check your connection and try again.');
  }

  if (response.ok) return (await response.json()) as T;

  let data: ErrorBody = {};
  try {
    data = (await response.json()) as ErrorBody;
  } catch {
    // Non-JSON error (e.g. the API server isn't running behind the dev proxy).
  }
  const code = data.error?.code;
  const appCode: AppErrorCode =
    code === 'rate_limited' ? 'validation' : code === 'payload_too_large' ? 'quota' : KNOWN.includes(code as AppErrorCode) ? (code as AppErrorCode) : response.status >= 500 ? 'network' : 'unknown';
  const message =
    data.error?.message ??
    (response.status >= 500 ? 'The INK & SOUL server isn’t responding. If you’re running locally, start it with “npm run dev”.' : 'Something went wrong. Please try again.');
  throw new AppError(appCode, message, data.error?.field);
}

export const qs = (params: Record<string, string | number | undefined | null>) => {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') search.set(k, String(v));
  const s = search.toString();
  return s ? `?${s}` : '';
};
