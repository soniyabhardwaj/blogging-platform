import { Popover } from 'radix-ui';
import { Link } from 'react-router';
import { appMode } from '@/services';

/**
 * Honest labelling: in Demo mode, data lives in this browser only.
 * The badge explains that on click, so nobody mistakes demo data for a backend.
 */
export function DemoModeBadge() {
  if (appMode !== 'demo') return null;
  return (
    <Popover.Root>
      <Popover.Trigger
        className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-2 py-0.5 font-sans text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase transition-colors hover:border-ink hover:text-ink"
        aria-label="Demo mode: learn what this means"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        Demo
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={10}
          align="start"
          className="z-50 w-72 rounded-md border border-rule bg-paper-raised p-4 shadow-pop data-[state=open]:animate-fade-up"
        >
          <p className="font-serif text-lg font-medium text-ink">You’re in Demo mode</p>
          <p className="mt-2 font-sans text-sm leading-relaxed text-ink-muted">
            Everything works, but stories, likes, comments and accounts are saved in <strong className="text-ink">this browser only</strong>. No data
            is sent to a server.
          </p>
          <Link to="/about#demo-mode" className="mt-3 inline-block font-sans text-sm font-medium text-ink underline decoration-accent underline-offset-4">
            How INKSPACE works
          </Link>
          <Popover.Arrow className="fill-paper-raised" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
