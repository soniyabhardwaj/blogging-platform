import { Bell } from 'lucide-react';
import { Link } from 'react-router';
import { Tip } from '@/components/ui/Tooltip';
import { useNotifications } from '@/features/activity/hooks';

export function NotificationBell() {
  const { data } = useNotifications();
  const unread = data?.unread ?? 0;
  const label = unread ? `Notifications, ${unread} unread` : 'Notifications';
  return (
    <Tip label="Notifications">
      <Link
        to="/notifications"
        aria-label={label}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-ink transition-colors hover:bg-accent-soft"
      >
        <Bell size={18} strokeWidth={1.75} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-ink bg-accent px-1 font-sans text-[0.625rem] font-semibold text-accent-ink numerals">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>
    </Tip>
  );
}
