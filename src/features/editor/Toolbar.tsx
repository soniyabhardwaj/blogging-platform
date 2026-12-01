import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import {
  Bold,
  Code,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Tip } from '@/components/ui/Tooltip';
import { isMac } from '@/hooks';
import { cn } from '@/lib/cn';

interface ToolbarProps {
  editor: Editor;
  onLink: () => void;
  onImage: () => void;
}

/**
 * Formatting toolbar. In TipTap v3 the editor doesn't re-render React on every
 * keystroke, so we subscribe to just the active states we display (useEditorState).
 */
export function Toolbar({ editor, onLink, onImage }: ToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      codeBlock: e.isActive('codeBlock'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const mod = isMac() ? '⌘' : 'Ctrl';
  const chain = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Formatting" aria-orientation="horizontal" className="scrollbar-none flex items-center gap-0.5 overflow-x-auto">
      <ToolButton label="Heading" shortcut={`${mod}+Alt+2`} active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()} icon={<Heading2 />} />
      <ToolButton label="Subheading" shortcut={`${mod}+Alt+3`} active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()} icon={<Heading3 />} />
      <Divider />
      <ToolButton label="Bold" shortcut={`${mod}+B`} active={state.bold} onClick={() => chain().toggleBold().run()} icon={<Bold />} />
      <ToolButton label="Italic" shortcut={`${mod}+I`} active={state.italic} onClick={() => chain().toggleItalic().run()} icon={<Italic />} />
      <ToolButton label="Strikethrough" shortcut={`${mod}+Shift+S`} active={state.strike} onClick={() => chain().toggleStrike().run()} icon={<Strikethrough />} />
      <ToolButton label="Inline code" shortcut={`${mod}+E`} active={state.code} onClick={() => chain().toggleCode().run()} icon={<Code />} />
      <ToolButton label="Link" shortcut={`${mod}+K`} active={state.link} onClick={onLink} icon={<Link2 />} />
      <Divider />
      <ToolButton label="Bulleted list" shortcut={`${mod}+Shift+8`} active={state.bullet} onClick={() => chain().toggleBulletList().run()} icon={<List />} />
      <ToolButton label="Numbered list" shortcut={`${mod}+Shift+7`} active={state.ordered} onClick={() => chain().toggleOrderedList().run()} icon={<ListOrdered />} />
      <ToolButton label="Pull quote" shortcut={`${mod}+Shift+B`} active={state.quote} onClick={() => chain().toggleBlockquote().run()} icon={<Quote />} />
      <ToolButton label="Code block" shortcut={`${mod}+Alt+C`} active={state.codeBlock} onClick={() => chain().toggleCodeBlock().run()} icon={<Code2 />} />
      <ToolButton label="Image" onClick={onImage} icon={<ImagePlus />} />
      <ToolButton label="Section break" onClick={() => chain().setHorizontalRule().run()} icon={<Minus />} />
      <Divider />
      <ToolButton label="Undo" shortcut={`${mod}+Z`} disabled={!state.canUndo} onClick={() => chain().undo().run()} icon={<Undo2 />} />
      <ToolButton label="Redo" shortcut={`${mod}+Shift+Z`} disabled={!state.canRedo} onClick={() => chain().redo().run()} icon={<Redo2 />} />
    </div>
  );
}

function ToolButton({
  label,
  shortcut,
  icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  shortcut?: string;
  icon: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Tip label={shortcut ? `${label} (${shortcut})` : label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()} // keep the editor's selection
        onClick={onClick}
        className={cn(
          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm transition-colors [&>svg]:h-[17px] [&>svg]:w-[17px]',
          'disabled:pointer-events-none disabled:opacity-30',
          active ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:bg-accent-soft hover:text-ink',
        )}
      >
        {icon}
      </button>
    </Tip>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-rule" />;
}
