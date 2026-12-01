import { Bookmark, Heart, Link2, Mail, MessageCircle, Share2 } from 'lucide-react';
import { LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import { toast } from 'sonner';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/Menu';
import { Tip } from '@/components/ui/Tooltip';
import { cn } from '@/lib/cn';
import { formatCount } from '@/lib/text';
import type { ArticleWithAuthor } from '@/types/domain';
import { useRequireSignIn, useToggleBookmark, useToggleLike, useViewerState } from './hooks';

/** Framer Motion's animation features load on demand (LazyMotion keeps them out of the main bundle). */
const loadMotionFeatures = () => import('@/lib/motion-features').then((mod) => mod.default);

const actionClass =
  'inline-flex h-10 items-center gap-1.5 rounded-sm px-2.5 font-sans text-sm text-ink-muted transition-colors hover:bg-accent-soft hover:text-ink disabled:opacity-50';

export function LikeButton({ article }: { article: ArticleWithAuthor }) {
  const { data: viewer } = useViewerState(article.id);
  const like = useToggleLike(article);
  const requireSignIn = useRequireSignIn();
  const liked = !!viewer?.liked;

  return (
    <Tip label={liked ? 'Unlike' : 'Like this story'}>
      <button
        type="button"
        aria-pressed={liked}
        aria-label={`${liked ? 'Unlike' : 'Like'} story, ${article.likesCount} likes`}
        className={cn(actionClass, liked && 'text-accent-text hover:text-accent-text')}
        onClick={() => {
          if (!requireSignIn('Sign in to like stories.')) return;
          like.mutate(!liked);
        }}
      >
        <LazyMotion features={loadMotionFeatures} strict>
          <MotionConfig reducedMotion="user">
        <m.span
          key={liked ? 'on' : 'off'}
          initial={{ scale: liked ? 0.6 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="inline-flex"
        >
          <Heart size={19} strokeWidth={1.75} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
        </m.span>
          </MotionConfig>
        </LazyMotion>
        <span className="numerals">{formatCount(article.likesCount)}</span>
      </button>
    </Tip>
  );
}

export function BookmarkButton({ articleId, showLabel = false }: { articleId: string; showLabel?: boolean }) {
  const { data: viewer } = useViewerState(articleId);
  const bookmark = useToggleBookmark(articleId);
  const requireSignIn = useRequireSignIn();
  const saved = !!viewer?.bookmarked;

  return (
    <Tip label={saved ? 'Remove from saved' : 'Save for later'}>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? 'Remove from saved' : 'Save for later'}
        className={cn(actionClass, saved && 'text-ink')}
        onClick={() => {
          if (!requireSignIn('Sign in to save stories for later.')) return;
          bookmark.mutate(!saved);
        }}
      >
        <Bookmark size={19} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        {showLabel && <span>{saved ? 'Saved' : 'Save'}</span>}
      </button>
    </Tip>
  );
}

export function CommentsJump({ count }: { count: number }) {
  return (
    <Tip label="Jump to comments">
      <a href="#comments" className={actionClass} aria-label={`${count} comments, jump to discussion`}>
        <MessageCircle size={19} strokeWidth={1.75} aria-hidden="true" />
        <span className="numerals">{formatCount(count)}</span>
      </a>
    </Tip>
  );
}

/** Native share sheet on phones; copy link, X, LinkedIn and email elsewhere. */
export function ShareMenu({ title }: { title: string }) {
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard.');
    } catch {
      toast.error('Couldn’t copy automatically. Copy the address from your browser bar.');
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* user cancelled */
    }
  };

  const open = (href: string) => window.open(href, '_blank', 'noopener,noreferrer');
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator && window.matchMedia('(pointer: coarse)').matches;

  if (canNativeShare) {
    return (
      <button type="button" className={actionClass} onClick={nativeShare} aria-label="Share story">
        <Share2 size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
    );
  }

  return (
    <Menu>
      <Tip label="Share">
        <MenuTrigger className={actionClass} aria-label="Share story">
          <Share2 size={18} strokeWidth={1.75} aria-hidden="true" />
        </MenuTrigger>
      </Tip>
      <MenuContent>
        <MenuItem icon={<Link2 />} onSelect={copy}>
          Copy link
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<XLogo />} onSelect={() => open(`https://twitter.com/intent/tweet?text=${text}&url=${encoded}`)}>
          Share on X
        </MenuItem>
        <MenuItem icon={<LinkedInLogo />} onSelect={() => open(`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`)}>
          Share on LinkedIn
        </MenuItem>
        <MenuItem icon={<Mail />} onSelect={() => window.location.assign(`mailto:?subject=${text}&body=${encoded}`)}>
          Send by email
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.84v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.92 1.3-1.92 2.63V21h-4V9.75Z" />
    </svg>
  );
}

