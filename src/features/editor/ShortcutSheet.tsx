import { Kbd } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { isMac } from '@/hooks';

export function ShortcutSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const mod = isMac() ? '⌘' : 'Ctrl';
  const groups: Array<[string, Array<[string, string[]]>]> = [
    [
      'Editor',
      [
        ['Save draft', [mod, 'S']],
        ['Toggle preview', [mod, 'Shift', 'P']],
        ['Focus mode', [mod, '.']],
        ['Show shortcuts', [mod, '/']],
        ['Exit focus mode', ['Esc']],
      ],
    ],
    [
      'Formatting',
      [
        ['Bold', [mod, 'B']],
        ['Italic', [mod, 'I']],
        ['Link', [mod, 'K']],
        ['Inline code', [mod, 'E']],
        ['Heading / subheading', [mod, 'Alt', '2 / 3']],
        ['Bulleted list', [mod, 'Shift', '8']],
        ['Pull quote', [mod, 'Shift', 'B']],
      ],
    ],
    [
      'Markdown as you type',
      [
        ['Heading', ['##', 'Space']],
        ['List', ['-', 'Space']],
        ['Quote', ['>', 'Space']],
        ['Code block', ['```']],
        ['Section break', ['---']],
      ],
    ],
  ];

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Keyboard shortcuts" size="lg">
      <div className="grid gap-8 sm:grid-cols-2">
        {groups.map(([title, items]) => (
          <section key={title}>
            <h3 className="eyebrow mb-3 text-ink-muted">{title}</h3>
            <dl className="divide-y divide-rule">
              {items.map(([label, keys]) => (
                <div key={label} className="flex items-center justify-between gap-4 py-2">
                  <dt className="font-sans text-sm text-ink">{label}</dt>
                  <dd className="flex gap-1">
                    {keys.map((k) => (
                      <Kbd key={k}>{k}</Kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Modal>
  );
}
