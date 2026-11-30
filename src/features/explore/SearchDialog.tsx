import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Kbd } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { TOPICS } from '@/content/topics';
import { useDebounce } from '@/hooks';
import { qk } from '@/lib/queryKeys';
import { services } from '@/services';

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Quick search: live top results as you type; Enter opens full results on Explore. */
export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query.trim(), 250);
  const navigate = useNavigate();

  const { data, isFetching, isError } = useQuery({
    queryKey: qk.articles.list({ search: debounced, sort: 'popular', limit: 5 }),
    queryFn: () => services.articles.list({ search: debounced, sort: 'popular', limit: 5 }),
    enabled: open && debounced.length > 1,
  });

  const close = () => {
    onOpenChange(false);
    setQuery('');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    close();
    void navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => (o ? onOpenChange(o) : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed top-[8vh] left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-md border border-rule bg-paper-raised shadow-pop data-[state=open]:animate-fade-up">
          <Dialog.Title className="sr-only">Search INK & SOUL</Dialog.Title>
          <Dialog.Description className="sr-only">Search stories by title, writer, tag or keyword.</Dialog.Description>
          <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-rule px-4">
            <Search size={19} className="shrink-0 text-ink-muted" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stories, writers, tags…"
              aria-label="Search"
              className="h-14 w-full bg-transparent font-sans text-base text-ink outline-none placeholder:text-ink-faint focus-visible:outline-none"
            />
            {isFetching && <Spinner size={16} className="text-ink-muted" />}
            <Dialog.Close aria-label="Close search" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-ink-muted hover:bg-ink/[0.06] hover:text-ink">
              <X size={17} />
            </Dialog.Close>
          </form>

          <div className="max-h-[60vh] overflow-y-auto p-2">
            {debounced.length < 2 ? (
              <div className="p-3">
                <p className="eyebrow mb-3 text-ink-muted">Browse topics</p>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <Link
                      key={t.slug}
                      to={`/topics/${t.slug}`}
                      onClick={close}
                      className="rounded-full border border-rule-strong px-3 py-1 font-sans text-sm text-ink-muted transition-colors hover:border-ink hover:text-ink"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : isError ? (
              <p className="p-4 font-sans text-sm text-danger">Search is unavailable right now. Press Enter to try the full search.</p>
            ) : data && data.items.length === 0 ? (
              <p className="p-4 font-sans text-sm text-ink-muted">
                No stories match “<span className="text-ink">{debounced}</span>”. Try a broader word.
              </p>
            ) : (
              <ul aria-label="Top results">
                {data?.items.map((a) => (
                  <li key={a.id}>
                    <Link
                      to={`/stories/${a.slug}`}
                      onClick={close}
                      className="flex flex-col gap-1 rounded-sm px-3 py-2.5 transition-colors hover:bg-ink/[0.05] focus-visible:bg-ink/[0.05]"
                    >
                      <span className="font-serif text-[1.05rem] font-medium text-ink">{a.title}</span>
                      <span className="font-sans text-[0.8125rem] text-ink-muted">
                        {a.author.name} · {a.readingMinutes} min read
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-rule px-4 py-2.5 font-sans text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Kbd>
                <CornerDownLeft size={11} />
              </Kbd>
              to see all results
            </span>
            {data && data.total > 5 && (
              <button type="button" onClick={submit} className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent">
                View all {data.total} <ArrowRight size={13} />
              </button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
