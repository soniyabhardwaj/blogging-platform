export type AppErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'conflict'
  | 'quota'
  | 'network'
  | 'unknown';

/**
 * The single error type every service throws. Components never parse raw
 * Supabase or browser errors; they read `code` and show friendly copy.
 */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly field?: string;

  constructor(code: AppErrorCode, message: string, field?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.field = field;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

const FALLBACK: Record<AppErrorCode, string> = {
  unauthorized: 'Please sign in to continue.',
  forbidden: 'You don’t have permission to do that.',
  not_found: 'We couldn’t find what you were looking for.',
  validation: 'Some details need another look.',
  conflict: 'That’s already taken.',
  quota: 'Your browser storage is full. Try a smaller image or reset demo data in Settings.',
  network: 'We couldn’t reach the server. Check your connection and try again.',
  unknown: 'Something went wrong on our side. Please try again.',
};

/** Human-readable message for any thrown value. */
export function errorMessage(error: unknown): string {
  if (isAppError(error)) return error.message || FALLBACK[error.code];
  return FALLBACK.unknown;
}
