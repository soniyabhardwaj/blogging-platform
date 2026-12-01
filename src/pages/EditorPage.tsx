import { EditorContent, useEditor } from '@tiptap/react';
import {
  ArrowLeft,
  Eye,
  ImagePlus,
  Keyboard,
  Maximize2,
  Minimize2,
  PenLine,
  Settings2,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge, TopicLabel } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CoverImage } from '@/components/ui/CoverImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Modal } from '@/components/ui/Modal';
import { PageLoader, Spinner } from '@/components/ui/Spinner';
import { Logo } from '@/components/layout/Logo';
import { ArticleBody } from '@/features/articles/ArticleBody';
import { useArticleForEdit, usePublishArticle, useSaveDraft } from '@/features/articles/hooks';
import { useAuth } from '@/features/auth/auth-context';
import { createExtensions } from '@/features/editor/extensions';
import { ImagePicker } from '@/features/editor/ImagePicker';
import { LinkDialog } from '@/features/editor/LinkDialog';
import { PublishDialog } from '@/features/editor/PublishDialog';
import { ShortcutSheet } from '@/features/editor/ShortcutSheet';
import { Toolbar } from '@/features/editor/Toolbar';
import { EMPTY_DRAFT, draftFromArticle, type DraftState } from '@/features/editor/types';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { useHotkey } from '@/hooks';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/date';
import { countWords, htmlToText, readingMinutes } from '@/lib/text';
import { errorMessage, isAppError } from '@/services';
import type { Article } from '@/types/domain';

const AUTOSAVE_DELAY = 1500;

/**
 * /write (new story) and /write/:id (edit). Loads the story, then hands it to
 * the workspace. When a new draft is first saved we update the URL to
 * /write/:id without remounting, so the writer's cursor stays put.
 */
export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  // The id of a draft created on this visit: it's already in the editor, so don't reload it.
  const [createdId, setCreatedId] = useState<string | null>(null);
  const isOwnNewDraft = !!id && id === createdId;
  const query = useArticleForEdit(isOwnNewDraft ? undefined : id);

  const onCreated = useCallback(
    (newId: string) => {
      setCreatedId(newId);
      void navigate(`/write/${newId}`, { replace: true });
    },
    [navigate],
  );

  if (id && !isOwnNewDraft) {
    if (query.isLoading) return <PageLoader label="Opening your story" />;
    if (query.isError || !query.data) {
      const forbidden = isAppError(query.error) && query.error.code === 'forbidden';
      return (
        <div className="container-page py-20">
          <title>Story unavailable · INK & SOUL</title>
          <EmptyState
            eyebrow={forbidden ? 'Not your story' : 'Story not found'}
            title={forbidden ? 'You can only edit stories you wrote' : 'We couldn’t open this story'}
            body={forbidden ? 'Ask the writer if you’d like to suggest changes.' : errorMessage(query.error)}
            action={
              <Button asChild>
                <Link to="/dashboard">Go to your stories</Link>
              </Button>
            }
          />
        </div>
      );
    }
  }

  return <EditorWorkspace key={isOwnNewDraft ? 'new' : (id ?? 'new')} initial={isOwnNewDraft ? null : (query.data ?? null)} onCreated={onCreated} />;
}

/* ------------------------------------------------------------------ */

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function isEmptyDraft(d: DraftState) {
  return !d.title.trim() && !htmlToText(d.content) && !d.coverUrl;
}

function EditorWorkspace({ initial, onCreated }: { initial: Article | null; onCreated: (id: string) => void }) {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const saveDraft = useSaveDraft();
  const publish = usePublishArticle();

  const [draft, setDraft] = useState<DraftState>(() => (initial ? draftFromArticle(initial) : EMPTY_DRAFT));
  const [status, setStatus] = useState(initial?.status ?? 'draft');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [wordCount, setWordCount] = useState(initial?.wordCount ?? 0);
  const [version, setVersion] = useState(0);
  const [savedVersion, setSavedVersion] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>(initial ? 'saved' : 'idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(initial?.updatedAt ?? null);

  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [focusMode, setFocusMode] = useState(false);
  const [dialog, setDialog] = useState<null | 'publish' | 'settings' | 'cover' | 'image' | 'link' | 'shortcuts'>(null);

  const isPublished = status === 'published';
  const dirty = version !== savedVersion;

  // Refs give async callbacks the *latest* values (avoids stale closures).
  const draftRef = useRef(draft);
  const versionRef = useRef(version);
  const idRef = useRef<string | null>(initial?.id ?? null);
  const dirtyRef = useRef(dirty);
  const allowLeave = useRef(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    draftRef.current = draft;
    versionRef.current = version;
    dirtyRef.current = dirty;
  });

  const update = useCallback((patch: Partial<DraftState>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setVersion((v) => v + 1);
  }, []);

  /* ---------------- TipTap ---------------- */
  const extensions = useMemo(() => createExtensions(), []);
  const editor = useEditor({
    extensions,
    content: initial?.content ?? '',
    editorProps: {
      attributes: {
        class: 'prose-ink',
        'aria-label': 'Story body',
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    onUpdate: ({ editor: e }) => {
      update({ content: e.isEmpty ? '' : e.getHTML() });
      setWordCount(countWords(e.getText()));
    },
  });

  /* ---------------- Saving ---------------- */
  /** Saves are queued so two saves never race each other. */
  const saveNow = useCallback(
    (options: { silent?: boolean } = {}) => {
      const run = async (): Promise<Article | null> => {
        const snapshot = draftRef.current;
        const snapshotVersion = versionRef.current;
        if (isEmptyDraft(snapshot) && !idRef.current) return null;
        setSaveState('saving');
        try {
          const saved = await saveDraft.mutateAsync({ id: idRef.current ?? undefined, ...snapshot });
          if (!idRef.current) {
            idRef.current = saved.id;
            onCreated(saved.id);
          }
          setSlug(saved.slug);
          setStatus(saved.status);
          setSavedVersion(snapshotVersion);
          setLastSavedAt(saved.updatedAt);
          setSaveState('saved');
          if (!options.silent) toast.success(isPublished ? 'Changes saved.' : 'Draft saved.');
          return saved;
        } catch (error) {
          setSaveState('error');
          toast.error(errorMessage(error));
          throw error;
        }
      };
      const next = queue.current.then(run, run);
      queue.current = next.catch(() => undefined);
      return next;
    },
    [saveDraft, onCreated, isPublished],
  );

  // Autosave drafts 1.5s after the writer pauses. Published stories are only
  // changed when the writer explicitly clicks "Update", never silently.
  useEffect(() => {
    if (!dirty || isPublished) return;
    const t = setTimeout(() => void saveNow({ silent: true }).catch(() => undefined), AUTOSAVE_DELAY);
    return () => clearTimeout(t);
  }, [version, dirty, isPublished, saveNow]);

  /* ---------------- Leaving with unsaved changes ---------------- */
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !allowLeave.current && dirtyRef.current && !nextLocation.pathname.startsWith('/write') && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  /* ---------------- Publishing ---------------- */
  const handlePublish = async () => {
    let saved: Article | null;
    try {
      saved = await saveNow({ silent: true });
    } catch {
      return; // saveNow already showed an error toast
    }
    const id = saved?.id ?? idRef.current;
    if (!id) return;
    let final = saved;
    if (!isPublished) {
      try {
        final = await publish.mutateAsync(id);
      } catch (error) {
        toast.error(errorMessage(error));
        return;
      }
    }
    allowLeave.current = true;
    setDialog(null);
    toast.success(isPublished ? 'Your story has been updated.' : 'Your story is live.', {
      description: isPublished ? undefined : 'Share it with someone who’d enjoy it.',
    });
    void navigate(`/stories/${final?.slug ?? slug}`);
  };

  /* ---------------- Keyboard shortcuts ---------------- */
  useHotkey('s', () => void saveNow().catch(() => undefined), { mod: true, allowInInputs: true });
  useHotkey('p', () => setMode((m) => (m === 'write' ? 'preview' : 'write')), { mod: true, shift: true, allowInInputs: true });
  useHotkey('.', () => setFocusMode((f) => !f), { mod: true, allowInInputs: true });
  useHotkey('/', () => setDialog('shortcuts'), { mod: true, allowInInputs: true });
  useHotkey('k', () => editor?.isFocused && setDialog('link'), { mod: true, allowInInputs: true });
  useHotkey('Escape', () => setFocusMode(false), { allowInInputs: true, enabled: focusMode && dialog === null });

  /* ---------------- Render ---------------- */
  const minutes = readingMinutes(wordCount);
  const statusText =
    saveState === 'saving'
      ? 'Saving…'
      : saveState === 'error'
        ? 'Couldn’t save'
        : dirty
          ? isPublished
            ? 'Unpublished changes'
            : 'Editing…'
          : lastSavedAt
            ? `Saved ${formatTime(lastSavedAt)}`
            : 'New draft';

  if (!editor) return <PageLoader label="Preparing the editor" />;

  return (
    <div className={cn('min-h-dvh transition-colors duration-300', focusMode ? 'bg-paper' : 'bg-paper-sunken')}>
      <title>{`${draft.title || 'New story'} · Editor · INK & SOUL`}</title>

      {/* Top bar */}
      <header
        className={cn(
          'sticky top-0 z-30 border-b border-ink bg-paper transition-opacity duration-300',
          focusMode && 'opacity-0 hover:opacity-100 focus-within:opacity-100',
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6">
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 font-sans text-sm text-ink-muted hover:bg-accent-soft hover:text-ink">
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Your stories</span>
          </Link>
          <span className="hidden h-5 w-px bg-rule sm:block" aria-hidden="true" />
          <div className="hidden sm:block">
            <Logo />
          </div>
          <div className="ml-2 flex items-center gap-2 font-sans text-[0.8125rem] text-ink-muted" aria-live="polite">
            <span className="hidden sm:inline-flex"><StatusBadge status={status} /></span>
            <span className={cn('hidden items-center gap-1.5 md:inline-flex', saveState === 'error' && 'text-danger')}>
              {saveState === 'saving' && <Spinner size={12} />}
              {statusText}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <IconButton label="Keyboard shortcuts" onClick={() => setDialog('shortcuts')} icon={<Keyboard size={18} strokeWidth={1.75} />} className="hidden md:inline-flex" />
            <IconButton
              label={focusMode ? 'Exit focus mode' : 'Focus mode'}
              onClick={() => setFocusMode((f) => !f)}
              icon={focusMode ? <Minimize2 size={17} strokeWidth={1.75} /> : <Maximize2 size={17} strokeWidth={1.75} />}
              className="hidden md:inline-flex"
            />
            <ThemeToggle />
            <IconButton label="Story settings" onClick={() => setDialog('settings')} icon={<Settings2 size={18} strokeWidth={1.75} />} />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMode((m) => (m === 'write' ? 'preview' : 'write'))}
              aria-pressed={mode === 'preview'}
              leftIcon={mode === 'preview' ? <PenLine size={14} /> : <Eye size={14} />}
            >
              {mode === 'preview' ? 'Edit' : 'Preview'}
            </Button>
            {isPublished ? (
              <Button size="sm" disabled={!dirty} onClick={() => setDialog('publish')}>
                Update
              </Button>
            ) : (
              <Button size="sm" variant="accent" onClick={() => setDialog('publish')}>
                Publish
              </Button>
            )}
          </div>
        </div>

        {mode === 'write' && !focusMode && (
          <div className="border-t border-rule">
            <div className="mx-auto max-w-6xl px-3 py-1 md:px-5">
              <Toolbar editor={editor} onLink={() => setDialog('link')} onImage={() => setDialog('image')} />
            </div>
          </div>
        )}
      </header>

      {/* Writing surface */}
      <main id="main" className={cn('mx-auto px-3 pb-40 md:px-5', focusMode ? 'max-w-[46rem] pt-20' : 'max-w-[52rem] pt-6 md:pt-10')}>
        {/* The page: a white sheet on a peach-tinted desk. Focus mode drops the sheet. */}
        <div className={cn(!focusMode && 'border border-rule bg-paper-raised px-5 py-8 sm:px-8 md:px-16 md:py-14')}>
        {mode === 'write' ? (
          <>
            <CoverEditor
              coverUrl={draft.coverUrl}
              coverAlt={draft.coverAlt}
              onPick={() => setDialog('cover')}
              onRemove={() => update({ coverUrl: null, coverAlt: '' })}
            />
            <label htmlFor="story-title" className="sr-only">Title</label>
            <AutoTextarea
              id="story-title"
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Title"
              maxLength={150}
              className="font-serif text-headline-xl font-medium text-ink"
              onEnter={() => document.getElementById('story-subtitle')?.focus()}
            />
            <label htmlFor="story-subtitle" className="sr-only">Subtitle</label>
            <AutoTextarea
              id="story-subtitle"
              value={draft.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="Add a subtitle that makes people want to read on (optional)"
              maxLength={220}
              className="mt-3 font-serif text-standfirst text-ink-muted italic"
              onEnter={() => editor.commands.focus('start')}
            />
            <div className="mt-8 border-t border-ink pt-8">
              <EditorContent editor={editor} />
            </div>
          </>
        ) : (
          <article aria-label="Preview">
            <p className="eyebrow mb-8 flex w-fit items-center gap-2 bg-accent px-3 py-1.5 text-accent-ink">
              Preview: this is how readers will see your story
            </p>
            {draft.coverUrl && (
              <CoverImage src={draft.coverUrl} alt={draft.coverAlt} ratio={16 / 9} widths={[800, 1200]} sizes="46rem" className="mb-10" />
            )}
            <TopicLabel topic={draft.topic} asLink={false} />
            <h1 className="mt-4 font-serif text-headline-xl font-medium text-ink">{draft.title || 'Untitled story'}</h1>
            {draft.subtitle && <p className="mt-4 font-serif text-standfirst text-ink-muted italic">{draft.subtitle}</p>}
            {profile && (
              <div className="mt-6 flex items-center gap-3 border-y border-rule py-4 font-sans text-sm text-ink-muted">
                <Avatar name={profile.name} src={profile.avatarUrl} size="sm" alt="" />
                <span className="font-medium text-ink">{profile.name}</span> · {minutes} min read
              </div>
            )}
            <div className="mt-10">
              {draft.content ? (
                <ArticleBody html={draft.content} />
              ) : (
                <p className="font-serif text-lg text-ink-faint italic">Your story is empty. Switch back to Edit to start writing.</p>
              )}
            </div>
          </article>
        )}
        </div>
      </main>

      {/* Footer meta */}
      <footer
        className={cn(
          'fixed inset-x-0 bottom-0 z-20 border-t border-ink bg-paper transition-opacity duration-300',
          focusMode && 'opacity-0 hover:opacity-100',
        )}
      >
        <div className="mx-auto flex h-11 max-w-6xl items-center justify-between px-4 font-mono text-[0.6875rem] tracking-wide text-ink-muted uppercase md:px-6">
          <span className="numerals" aria-live="polite">
            {wordCount} {wordCount === 1 ? 'word' : 'words'} · {minutes} min read
          </span>
          <span className="hidden sm:inline">
            {isPublished ? 'Published stories update only when you click Update.' : 'Drafts save automatically.'} Press{' '}
            <kbd className="font-mono">Ctrl /</kbd> for shortcuts.
          </span>
          {focusMode && (
            <button type="button" onClick={() => setFocusMode(false)} className="font-medium text-ink hover:text-accent-text">
              Exit focus mode
            </button>
          )}
        </div>
      </footer>

      {/* Dialogs */}
      <PublishDialog
        open={dialog === 'publish' || dialog === 'settings'}
        onOpenChange={(o) => setDialog(o ? dialog : null)}
        mode={dialog === 'settings' ? 'settings' : isPublished ? 'update' : 'publish'}
        draft={draft}
        wordCount={wordCount}
        onChange={update}
        onConfirm={handlePublish}
      />
      <ImagePicker
        open={dialog === 'cover'}
        onOpenChange={(o) => setDialog(o ? 'cover' : null)}
        title="Choose a cover image"
        purpose="cover"
        onPick={({ url, alt }) => update({ coverUrl: url, coverAlt: alt })}
      />
      <ImagePicker
        open={dialog === 'image'}
        onOpenChange={(o) => setDialog(o ? 'image' : null)}
        title="Insert an image"
        purpose="inline"
        onPick={({ url, alt }) => editor.chain().focus().setImage({ src: url, alt }).run()}
      />
      <LinkDialog editor={editor} open={dialog === 'link'} onOpenChange={(o) => setDialog(o ? 'link' : null)} />
      <ShortcutSheet open={dialog === 'shortcuts'} onOpenChange={(o) => setDialog(o ? 'shortcuts' : null)} />

      <Modal
        open={blocker.state === 'blocked'}
        onOpenChange={(o) => !o && blocker.reset?.()}
        title="Leave without saving?"
        description={isPublished ? 'Your published story hasn’t been updated with your latest changes.' : 'Your latest changes haven’t been saved yet.'}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => blocker.proceed?.()}>
              Discard changes
            </Button>
            <Button variant="secondary" onClick={() => blocker.reset?.()}>
              Keep editing
            </Button>
            {!isPublished && (
              <Button
                onClick={async () => {
                  // Remember where the writer was going. Saving a brand-new draft
                  // updates the URL (/write → /write/:id), which cancels the blocked
                  // navigation, so we navigate to the destination ourselves.
                  const destination = blocker.location;
                  blocker.reset?.();
                  try {
                    await saveNow({ silent: true });
                  } catch {
                    return; // stay in the editor; saveNow showed the error
                  }
                  allowLeave.current = true;
                  if (destination) void navigate(destination.pathname + destination.search + destination.hash);
                }}
              >
                Save and leave
              </Button>
            )}
          </>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CoverEditor({ coverUrl, coverAlt, onPick, onRemove }: { coverUrl: string | null; coverAlt: string; onPick: () => void; onRemove: () => void }) {
  if (!coverUrl) {
    return (
      <button
        type="button"
        onClick={onPick}
        className="mb-8 inline-flex items-center gap-2 border border-dashed border-control px-3 py-1.5 font-sans text-sm text-ink-muted transition-colors hover:border-ink hover:bg-accent hover:text-accent-ink"
      >
        <ImagePlus size={16} aria-hidden="true" /> Add a cover image
      </button>
    );
  }
  return (
    <figure className="group relative mb-10">
      <CoverImage src={coverUrl} alt={coverAlt} ratio={16 / 9} widths={[800, 1200]} sizes="46rem" />
      <div className="absolute top-3 right-3 flex gap-2 opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
        <Button size="sm" variant="secondary" className="bg-paper-raised" onClick={onPick}>
          Change
        </Button>
        <Button size="sm" variant="secondary" className="bg-paper-raised" onClick={onRemove} leftIcon={<Trash2 size={14} />}>
          Remove
        </Button>
      </div>
    </figure>
  );
}

/** A textarea that grows with its content and treats Enter as "move to next field". */
function AutoTextarea({
  className,
  onEnter,
  ...props
}: ComponentProps<'textarea'> & { onEnter?: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  useEffect(resize, [props.value]);
  return (
    <textarea
      ref={ref}
      rows={1}
      {...props}
      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
        props.onChange?.(e);
        resize();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey && onEnter) {
          e.preventDefault();
          onEnter();
        }
      }}
      className={cn('block w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-ink-faint focus-visible:outline-none', className)}
    />
  );
}
