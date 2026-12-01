import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircle, MoreHorizontal, Pencil, Reply, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CharacterCount, Textarea } from '@/components/ui/Field';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/Menu';
import { ConfirmDialog } from '@/components/ui/Modal';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/cn';
import { timeAgo } from '@/lib/date';
import { commentSchema, type CommentValues } from '@/lib/validation';
import type { CommentWithAuthor } from '@/types/domain';
import { useComments, useCreateComment, useDeleteComment, useUpdateComment } from './hooks';

export function CommentSection({ articleId, articleAuthorId }: { articleId: string; articleAuthorId: string }) {
  const { status, profile } = useAuth();
  const location = useLocation();
  const { data, isLoading, isError, error, refetch } = useComments(articleId);
  const count = data?.reduce((n, t) => n + (t.deleted ? 0 : 1) + t.replies.filter((r) => !r.deleted).length, 0) ?? 0;

  return (
    <section id="comments" aria-labelledby="comments-heading" className="scroll-mt-24">
      <header className="flex items-baseline justify-between border-t-2 border-ink pt-3">
        <h2 id="comments-heading" className="eyebrow text-ink">
          Responses {data && <span className="text-ink-muted numerals">({count})</span>}
        </h2>
      </header>

      <div className="mt-6">
        {status === 'authenticated' ? (
          <CommentForm articleId={articleId} avatar={{ name: profile?.name ?? 'You', src: profile?.avatarUrl ?? null }} />
        ) : status === 'guest' ? (
          <div className="flex flex-col gap-4 rounded-sm border border-rule bg-paper-raised p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-serif text-lg text-ink">What are your thoughts?</p>
            <Button asChild variant="secondary">
              <Link to={`/login?next=${encodeURIComponent(location.pathname + '#comments')}`}>Sign in to respond</Link>
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {isError ? (
          <QueryError error={error} onRetry={() => refetch()} title="Responses didn’t load" />
        ) : isLoading ? (
          <div className="space-y-8" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-3" aria-hidden="true">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-32" />
                  <SkeletonText lines={2} className="mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : data && data.length === 0 ? (
          <EmptyState
            className="py-10"
            icon={<MessageCircle size={20} />}
            title="No responses yet"
            body="Start the conversation. Thoughtful replies are the best part of reading together."
          />
        ) : (
          <ol className="divide-y divide-rule">
            {data?.map((thread) => (
              <li key={thread.id} className="py-6 first:pt-0">
                <CommentItem comment={thread} articleId={articleId} articleAuthorId={articleAuthorId} canReply />
                {thread.replies.length > 0 && (
                  <ol className="mt-5 ml-4 space-y-5 border-l border-rule pl-5 sm:ml-12">
                    {thread.replies.map((r) => (
                      <li key={r.id}>
                        <CommentItem comment={r} articleId={articleId} articleAuthorId={articleAuthorId} replyToId={thread.id} canReply />
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function CommentForm({
  articleId,
  avatar,
  parentId,
  onDone,
  autoFocus,
  placeholder = 'Share a thoughtful response…',
}: {
  articleId: string;
  avatar?: { name: string; src: string | null };
  parentId?: string;
  onDone?: () => void;
  autoFocus?: boolean;
  placeholder?: string;
}) {
  const create = useCreateComment(articleId);
  const [focused, setFocused] = useState(!!autoFocus);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<CommentValues>({ resolver: zodResolver(commentSchema), defaultValues: { body: '' } });
  const body = useWatch({ control, name: 'body' });

  const onSubmit = async (values: CommentValues) => {
    await create.mutateAsync({ body: values.body, parentId });
    reset();
    setFocused(false);
    onDone?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex gap-3">
      {avatar && <Avatar name={avatar.name} src={avatar.src} size="sm" alt="" className="mt-1" />}
      <div className="flex-1">
        <label htmlFor={`comment-${parentId ?? 'root'}`} className="sr-only">
          {parentId ? 'Write a reply' : 'Write a response'}
        </label>
        <Textarea
          id={`comment-${parentId ?? 'root'}`}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={errors.body ? `comment-error-${parentId ?? 'root'}` : undefined}
          className={cn('transition-[min-height]', focused || body ? 'min-h-28' : 'min-h-12')}
          {...register('body')}
        />
        {errors.body && (
          <p id={`comment-error-${parentId ?? 'root'}`} role="alert" className="mt-1.5 font-sans text-[0.8125rem] text-danger">
            {errors.body.message}
          </p>
        )}
        {(focused || body) && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <CharacterCount value={body.length} max={2000} />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  reset();
                  setFocused(false);
                  onDone?.();
                }}
              >
                Cancel
              </Button>
              <Button size="sm" type="submit" loading={create.isPending}>
                {parentId ? 'Reply' : 'Respond'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
function CommentItem({
  comment,
  articleId,
  articleAuthorId,
  replyToId,
  canReply,
}: {
  comment: CommentWithAuthor;
  articleId: string;
  articleAuthorId: string;
  /** For replies: new replies attach to the top-level thread. */
  replyToId?: string;
  canReply: boolean;
}) {
  const { session } = useAuth();
  const [mode, setMode] = useState<'view' | 'edit' | 'reply'>('view');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const update = useUpdateComment(articleId);
  const remove = useDeleteComment(articleId);
  const isOwn = session?.userId === comment.authorId;

  if (comment.deleted) {
    return <p className="py-2 font-sans text-sm text-ink-faint italic">This response was deleted by its author.</p>;
  }

  const saveEdit = async () => {
    const text = draft.trim();
    if (text.length < 2) return;
    await update.mutateAsync({ id: comment.id, body: text });
    setMode('view');
  };

  return (
    <article aria-label={`Response from ${comment.author.name}`}>
      <header className="flex items-center gap-3">
        <Link to={`/writers/${comment.author.username}`} tabIndex={-1} aria-hidden="true">
          <Avatar name={comment.author.name} src={comment.author.avatarUrl} size="sm" alt="" />
        </Link>
        <div className="min-w-0 flex-1 font-sans text-sm">
          <Link to={`/writers/${comment.author.username}`} className="font-semibold text-ink hover:text-accent-text">
            {comment.author.name}
          </Link>
          {comment.authorId === articleAuthorId && (
            <span className="ml-2 rounded-sm bg-accent px-1.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-accent-ink uppercase">Author</span>
          )}
          <p className="text-[0.8125rem] text-ink-muted">
            <time dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
            {comment.editedAt && <span> · edited</span>}
          </p>
        </div>
        {isOwn && mode === 'view' && (
          <Menu>
            <MenuTrigger aria-label="Response options" className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted hover:bg-accent-soft hover:text-ink">
              <MoreHorizontal size={17} />
            </MenuTrigger>
            <MenuContent>
              <MenuItem icon={<Pencil />} onSelect={() => { setDraft(comment.body); setMode('edit'); }}>
                Edit response
              </MenuItem>
              <MenuItem icon={<Trash2 />} tone="danger" onSelect={() => setConfirmOpen(true)}>
                Delete response
              </MenuItem>
            </MenuContent>
          </Menu>
        )}
      </header>

      {mode === 'edit' ? (
        <div className="mt-3 sm:ml-11">
          <label htmlFor={`edit-${comment.id}`} className="sr-only">Edit your response</label>
          <Textarea id={`edit-${comment.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus maxLength={2000} />
          <div className="mt-3 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setMode('view')}>Cancel</Button>
            <Button size="sm" onClick={saveEdit} loading={update.isPending} disabled={draft.trim().length < 2}>Save changes</Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 font-sans text-[0.9688rem] leading-relaxed whitespace-pre-line text-ink sm:ml-11">{comment.body}</p>
      )}

      {canReply && mode === 'view' && session && (
        <button
          type="button"
          onClick={() => setMode('reply')}
          className="mt-2 inline-flex items-center gap-1.5 rounded-sm py-1 font-sans text-[0.8125rem] font-medium text-ink-muted transition-colors hover:text-ink sm:ml-11"
        >
          <Reply size={14} aria-hidden="true" /> Reply
        </button>
      )}

      {mode === 'reply' && (
        <div className="mt-4 sm:ml-11">
          <CommentForm
            articleId={articleId}
            parentId={replyToId ?? comment.id}
            autoFocus
            placeholder={`Reply to ${comment.author.name}…`}
            onDone={() => setMode('view')}
          />
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this response?"
        description="This can’t be undone. If others have replied, their replies will stay visible."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => remove.mutateAsync(comment.id)}
      />
    </article>
  );
}
