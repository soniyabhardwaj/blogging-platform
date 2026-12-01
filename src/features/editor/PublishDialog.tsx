import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CharacterCount, Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { TOPICS } from '@/content/topics';
import { usePopularTags } from '@/features/articles/hooks';
import { articleMetaSchema } from '@/lib/validation';
import type { TopicSlug } from '@/types/domain';
import type { DraftState } from './types';
import { TagInput } from './TagInput';

const MIN_WORDS_TO_PUBLISH = 30;

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'publish' | 'update' | 'settings';
  draft: DraftState;
  wordCount: number;
  onChange: (patch: Partial<DraftState>) => void;
  onConfirm: () => Promise<void>;
}

/** Validates a story before it goes live: content, topic, tags, alt text and SEO fields. */
function validateForPublish(draft: DraftState, wordCount: number): Record<string, string> {
  const errors: Record<string, string> = {};
  const parsed = articleMetaSchema.safeParse(draft);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      errors[key] ??= issue.message;
    }
  }
  if (wordCount < MIN_WORDS_TO_PUBLISH) errors.content = `Stories need at least ${MIN_WORDS_TO_PUBLISH} words. You have ${wordCount}.`;
  if (draft.coverUrl && !draft.coverAlt.trim()) errors.coverAlt = 'Describe the cover image for readers using screen readers.';
  return errors;
}

export function PublishDialog({ open, onOpenChange, mode, draft, wordCount, onChange, onConfirm }: PublishDialogProps) {
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const tags = usePopularTags(20);
  const errors = mode === 'settings' && !attempted ? {} : validateForPublish(draft, wordCount);
  const visibleErrors = attempted ? errors : {};
  const blocking = ['title', 'content'].filter((k) => errors[k]);

  const confirm = async () => {
    setAttempted(true);
    if (mode !== 'settings' && Object.keys(validateForPublish(draft, wordCount)).length > 0) return;
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  const seoTitle = draft.seoTitle || draft.title || 'Your story title';
  const seoDescription = draft.seoDescription || draft.subtitle || 'A short summary of your story will appear here in search results.';

  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        if (!busy) onOpenChange(o);
        if (!o) setAttempted(false);
      }}
      size="lg"
      title={mode === 'publish' ? 'Ready to publish?' : mode === 'update' ? 'Update your story' : 'Story settings'}
      description={
        mode === 'publish'
          ? 'Check how your story will be filed and found. You can change any of this later.'
          : mode === 'update'
            ? 'Changes go live as soon as you update.'
            : 'Topic, tags and how your story appears in search.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={busy}>
            {mode === 'settings' ? 'Done' : 'Keep editing'}
          </Button>
          {mode !== 'settings' && (
            <Button onClick={confirm} loading={busy}>
              {mode === 'publish' ? 'Publish now' : 'Update story'}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        {attempted && blocking.length > 0 && (
          <div role="alert" className="flex gap-3 border-l-4 border-danger bg-danger-soft p-4 font-sans text-sm text-danger">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <ul className="space-y-1">
              {blocking.map((k) => (
                <li key={k}>{errors[k]}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Topic" error={visibleErrors.topic}>
            {(p) => (
              <Select {...p} value={draft.topic} onChange={(e) => onChange({ topic: e.target.value as TopicSlug })}>
                {TOPICS.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <div className="flex flex-col gap-1.5">
            <span className="font-sans text-sm font-medium text-ink">Length</span>
            <p className="flex h-11 items-center font-sans text-[0.9375rem] text-ink-muted">
              {wordCount} words · {Math.max(1, Math.round(wordCount / 230))} min read
            </p>
          </div>
        </div>

        <Field label="Tags" hint="Up to 5. Tags help readers find your story." error={visibleErrors.tags}>
          {(p) => (
            <TagInput
              id={p.id}
              describedBy={p['aria-describedby']}
              value={draft.tags}
              onChange={(t) => onChange({ tags: t })}
              suggestions={tags.data?.map((t) => t.tag)}
            />
          )}
        </Field>

        {draft.coverUrl && (
          <Field label="Cover image description (alt text)" error={visibleErrors.coverAlt}>
            {(p) => <Input {...p} value={draft.coverAlt} onChange={(e) => onChange({ coverAlt: e.target.value })} placeholder="What does the cover image show?" />}
          </Field>
        )}

        <fieldset className="space-y-5 border-t-2 border-ink pt-2">
          <legend className="eyebrow bg-accent px-3 py-1.5 text-accent-ink">Search & sharing</legend>
          <Field label="SEO title" error={visibleErrors.seoTitle} aside={<CharacterCount value={draft.seoTitle.length} max={70} />}>
            {(p) => <Input {...p} value={draft.seoTitle} onChange={(e) => onChange({ seoTitle: e.target.value })} placeholder={draft.title || 'Defaults to your story title'} />}
          </Field>
          <Field label="Meta description" error={visibleErrors.seoDescription} aside={<CharacterCount value={draft.seoDescription.length} max={160} />}>
            {(p) => (
              <Textarea
                {...p}
                rows={3}
                value={draft.seoDescription}
                onChange={(e) => onChange({ seoDescription: e.target.value })}
                placeholder={draft.subtitle || 'Defaults to your subtitle'}
              />
            )}
          </Field>
          <div className="rounded-sm border border-rule bg-paper p-4" aria-label="Search result preview">
            <p className="font-sans text-xs text-ink-muted">inkandsoul.app › stories</p>
            <p className="mt-1 truncate font-sans text-lg text-[#1a3a8f] dark:text-[#8ab4f8]">{seoTitle}</p>
            <p className="mt-1 line-clamp-2 font-sans text-sm text-ink-muted">{seoDescription}</p>
          </div>
        </fieldset>
      </div>
    </Modal>
  );
}
