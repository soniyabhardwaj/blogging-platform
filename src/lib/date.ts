import { format, formatDistanceToNowStrict, isThisYear } from 'date-fns';

/** "Mar 4" this year, "Mar 4, 2025" otherwise: how magazines date bylines. */
export function formatPublishDate(iso: string): string {
  const d = new Date(iso);
  return isThisYear(d) ? format(d, 'MMM d') : format(d, 'MMM d, yyyy');
}

export function formatLongDate(iso: string): string {
  return format(new Date(iso), 'MMMM d, yyyy');
}

export function timeAgo(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  if (diff < 60_000) return 'just now';
  if (diff > 1000 * 60 * 60 * 24 * 30) return formatPublishDate(iso);
  return `${formatDistanceToNowStrict(d)} ago`;
}

export function formatTime(iso: string): string {
  return format(new Date(iso), 'h:mm a');
}
