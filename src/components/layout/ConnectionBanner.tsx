import { RotateCcw, WifiOff } from 'lucide-react';
import { useAuth } from '@/features/auth/auth-context';

/** Shown when the INK & SOUL server can't be reached, with a way to retry. */
export function ConnectionBanner() {
  const { connectionError, retryConnection } = useAuth();
  if (!connectionError) return null;
  return (
    <div role="alert" className="border-b border-danger/30 bg-danger-soft">
      <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5 font-sans text-sm text-danger">
        <WifiOff size={16} aria-hidden="true" />
        <p className="flex-1">We can’t reach the INK & SOUL server right now, so stories and accounts may not load.</p>
        <button type="button" onClick={retryConnection} className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
          <RotateCcw size={14} aria-hidden="true" /> Try again
        </button>
      </div>
    </div>
  );
}
