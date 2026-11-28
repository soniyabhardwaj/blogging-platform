import { Tooltip } from 'radix-ui';
import type { ReactNode } from 'react';

/** Supplementary label on hover/focus. Never the only way to learn what a control does. */
export function Tip({ label, children, side = 'bottom' }: { label: string; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side={side}
          sideOffset={6}
          className="z-50 rounded-sm bg-ink px-2 py-1 font-sans text-xs font-medium text-paper shadow-pop data-[state=delayed-open]:animate-fade-up"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
