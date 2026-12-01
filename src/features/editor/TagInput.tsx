import { X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { normalizeTag } from '@/lib/text';

interface TagInputProps {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  max?: number;
  suggestions?: string[];
  describedBy?: string;
}

/** Type a tag and press Enter or comma. Backspace on an empty field removes the last tag. */
export function TagInput({ id, value, onChange, max = 5, suggestions = [], describedBy }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const full = value.length >= max;

  const add = (raw: string) => {
    const tag = normalizeTag(raw);
    if (!tag || value.includes(tag) || full) return;
    onChange([...value, tag]);
    setDraft('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const unused = suggestions.filter((s) => !value.includes(s)).slice(0, 8);

  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-sm border border-control bg-paper-raised px-2 py-1.5 focus-within:border-ink focus-within:shadow-[0_0_0_1px_var(--ink)]">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-sm bg-accent-soft py-0.5 pr-1 pl-2.5 font-sans text-[0.8125rem] text-ink">
            #{tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ink-muted hover:bg-accent hover:text-accent-ink"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft && add(draft)}
          disabled={full}
          aria-describedby={describedBy}
          placeholder={full ? `Maximum of ${max} tags` : value.length ? 'Add another…' : 'e.g. typography, react'}
          className="h-7 min-w-32 flex-1 bg-transparent px-1 font-sans text-sm text-ink outline-none placeholder:text-ink-faint focus-visible:outline-none disabled:cursor-not-allowed"
        />
      </div>
      {unused.length > 0 && !full && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 font-sans text-xs text-ink-muted">
          <span>Popular:</span>
          {unused.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="px-1 py-0.5 font-mono text-[0.75rem] transition-colors hover:bg-accent hover:text-accent-ink">
              +{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
