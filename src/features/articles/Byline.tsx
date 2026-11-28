import { Link } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';
import { formatPublishDate } from '@/lib/date';
import type { ArticleSummary } from '@/types/domain';

interface BylineProps {
  article: Pick<ArticleSummary, 'author' | 'publishedAt' | 'updatedAt' | 'readingMinutes'>;
  showAvatar?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function Byline({ article, showAvatar = true, size = 'sm', className }: BylineProps) {
  const date = article.publishedAt ?? article.updatedAt;
  return (
    <div className={cn('flex min-w-0 items-center gap-2.5 font-sans text-ink-muted', size === 'sm' ? 'text-[0.8125rem]' : 'text-sm', className)}>
      {showAvatar && <Avatar name={article.author.name} src={article.author.avatarUrl} size={size === 'sm' ? 'xs' : 'sm'} alt="" />}
      <p className="flex min-w-0 flex-wrap items-center gap-x-1.5">
        <Link
          to={`/writers/${article.author.username}`}
          className="truncate font-medium text-ink ink-link"
        >
          {article.author.name}
        </Link>
        <span aria-hidden="true">·</span>
        <time dateTime={date}>{formatPublishDate(date)}</time>
        <span aria-hidden="true">·</span>
        <span>{article.readingMinutes} min read</span>
      </p>
    </div>
  );
}
