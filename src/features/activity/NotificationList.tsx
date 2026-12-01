import { Heart, MessageCircle, Reply, UserPlus } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';
import { timeAgo } from '@/lib/date';
import type { Notification } from '@/types/domain';

const ICON = { like: Heart, comment: MessageCircle, reply: Reply, follow: UserPlus };

function describe(n: Notification) {
  if (n.type === 'like') return 'liked';
  if (n.type === 'comment') return 'responded to';
  if (n.type === 'reply') return 'replied to your response on';
  return 'started following you';
}

/** One list used by the Notifications page and the dashboard's recent activity. */
export function NotificationList({ items, compact = false }: { items: Notification[]; compact?: boolean }) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {items.map((n) => {
        const Icon = ICON[n.type];
        const href = n.article ? `/stories/${n.article.slug}${n.type === 'like' ? '' : '#comments'}` : `/writers/${n.actor.username}`;
        return (
          <li key={n.id}>
            <Link to={href} className={cn('flex items-start gap-3 transition-colors hover:bg-paper-raised', compact ? 'py-3' : 'px-2 py-4')}>
              <span className="relative shrink-0">
                <Avatar name={n.actor.name} src={n.actor.avatarUrl} size={compact ? 'sm' : 'md'} alt="" />
                <span className="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-paper text-accent-text ring-1 ring-rule">
                  <Icon size={11} aria-hidden="true" fill={n.type === 'like' ? 'currentColor' : 'none'} />
                </span>
              </span>
              <span className="min-w-0 flex-1 font-sans text-sm leading-snug text-ink-muted">
                <span className="font-semibold text-ink">{n.actor.name}</span> {describe(n)}
                {n.article && <span className="font-serif text-[0.98rem] text-ink italic"> {n.article.title}</span>}
                <span className="mt-0.5 block text-xs text-ink-faint">
                  <time dateTime={n.createdAt}>{timeAgo(n.createdAt)}</time>
                </span>
              </span>
              {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-text" aria-label="Unread" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
