import type { Editor } from '@tiptap/react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';

/** Add, edit or remove a link on the current selection. */
export function LinkDialog({ editor, open, onOpenChange }: { editor: Editor; open: boolean; onOpenChange: (o: boolean) => void }) {
  const existing = (editor.getAttributes('link').href as string | undefined) ?? '';
  const [href, setHref] = useState(existing);
  const [error, setError] = useState<string | null>(null);

  // Reset the field each time the dialog opens for a new selection.
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setHref(existing);
      setError(null);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    let url = href.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      onOpenChange(false);
      return;
    }
    if (!/^(https?:|mailto:|\/)/i.test(url)) url = `https://${url}`;
    if (!/^(https?:\/\/[^\s.]+\.\S+|mailto:\S+@\S+|\/\S*)$/i.test(url)) {
      setError('Enter a valid web address, like https://example.com');
      return;
    }
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive('link')) {
      editor.chain().focus().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
    onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={existing ? 'Edit link' : 'Add a link'} size="sm">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Web address" error={error ?? undefined}>
          {(p) => <Input {...p} autoFocus value={href} onChange={(e) => setHref(e.target.value)} placeholder="https://" />}
        </Field>
        <div className="flex justify-end gap-2">
          {existing && (
            <Button
              variant="ghost"
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                onOpenChange(false);
              }}
            >
              Remove link
            </Button>
          )}
          <Button type="submit">{existing ? 'Update link' : 'Add link'}</Button>
        </div>
      </form>
    </Modal>
  );
}
