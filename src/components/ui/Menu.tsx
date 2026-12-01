import { DropdownMenu } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Dropdown menu built on Radix: arrow-key navigation, typeahead, Escape to
 * close and focus management come for free; we only own the styling.
 */
export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

export function MenuContent({ className, children, align = 'end', ...props }: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align={align}
        sideOffset={8}
        className={cn(
          'z-40 min-w-52 rounded-md border border-rule bg-paper-raised p-1.5 shadow-pop data-[state=open]:animate-fade-up',
          className,
        )}
        {...props}
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

interface MenuItemProps extends ComponentProps<typeof DropdownMenu.Item> {
  icon?: ReactNode;
  tone?: 'default' | 'danger';
}

export function MenuItem({ className, icon, tone = 'default', children, ...props }: MenuItemProps) {
  return (
    <DropdownMenu.Item
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2 font-sans text-sm outline-none select-none',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-accent-soft',
        tone === 'danger' ? 'text-danger' : 'text-ink',
        className,
      )}
      {...props}
    >
      {icon && <span className="text-ink-muted [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">{icon}</span>}
      {children}
    </DropdownMenu.Item>
  );
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="my-1.5 h-px bg-rule" />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <DropdownMenu.Label className="px-2.5 pt-1.5 pb-2">{children}</DropdownMenu.Label>;
}
