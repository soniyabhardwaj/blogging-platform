import { Upload } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';
import { sizedImage, unsplash } from '@/lib/images';
import { errorMessage, services } from '@/services';

/** A small curated library so writers can pick a good image without leaving the editor. */
const LIBRARY: Array<{ id: string; alt: string }> = [
  { id: '1519389950473-47ba0277781c', alt: 'Overhead view of a team working at laptops on a shared desk' },
  { id: '1486312338219-ce68d2c6f44d', alt: 'Hands typing on a laptop keyboard' },
  { id: '1532012197267-da84d127e765', alt: 'An open book in a narrow aisle of a bookshop' },
  { id: '1471107340929-a87cd0f5b5f3', alt: 'A fountain pen resting on a blank notebook' },
  { id: '1501504905252-473c47e087f8', alt: 'Laptop, notebook and coffee on a wooden table' },
  { id: '1477959858617-67f85cf4f1df', alt: 'Aerial view of a city skyline at dusk' },
  { id: '1451187580459-43490279c0fa', alt: 'Earth at night seen from orbit, with city lights' },
  { id: '1550745165-9bc0b252726f', alt: 'Retro computers and game consoles lit in pink and blue' },
  { id: '1460661419201-fd4cecdf8a8b', alt: 'Paint brushes thick with colourful paint' },
  { id: '1497633762265-9d179a990aa6', alt: 'A tall stack of colourful hardback books' },
  { id: '1518770660439-4636190af475', alt: 'Close-up of a computer circuit board' },
  { id: '1514525253161-7a46d19cd819', alt: 'Crowd at a concert under colourful stage lights' },
];

interface ImagePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  purpose: 'cover' | 'inline';
  onPick: (image: { url: string; alt: string }) => void;
}

export function ImagePicker({ open, onOpenChange, title, purpose, onPick }: ImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'library' | 'upload' | 'url'>('library');
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const choose = (image: { url: string; alt: string }) => {
    onPick(image);
    onOpenChange(false);
    setUrl('');
    setAlt('');
    setError(null);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await services.media.uploadImage(file, purpose);
      choose({ url: uploaded, alt: alt || file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]/g, ' ') });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onUrl = (e: FormEvent) => {
    e.preventDefault();
    if (!/^https:\/\/\S+\.\S+/i.test(url.trim())) {
      setError('Enter an image URL that starts with https://');
      return;
    }
    choose({ url: url.trim(), alt: alt.trim() });
  };

  const tabs = [
    ['library', 'Photo library'],
    ['upload', 'Upload'],
    ['url', 'From a link'],
  ] as const;

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} size="lg">
      <div role="tablist" aria-label="Image source" className="mb-5 flex gap-5 border-b border-rule">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setError(null);
            }}
            className={cn('-mb-px border-b-2 pb-2.5 font-sans text-sm font-medium', tab === id ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink')}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-sm bg-danger-soft px-3 py-2 font-sans text-sm text-danger">
          {error}
        </p>
      )}

      {tab === 'library' && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {LIBRARY.map((img) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => choose({ url: unsplash(img.id), alt: img.alt })}
                className="group block w-full overflow-hidden rounded-sm ring-offset-2 ring-offset-paper-raised focus-visible:ring-2 focus-visible:ring-accent"
              >
                <img
                  src={sizedImage(unsplash(img.id), 360, 240)}
                  alt={img.alt}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'upload' && (
        <div className="space-y-4">
          <Field label="Describe the image (alt text)" hint="Helps readers using screen readers. Describe what’s in the picture.">
            {(p) => <Input {...p} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. A notebook open on a desk" />}
          </Field>
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Choose an image file" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-rule-strong px-6 py-10 font-sans text-sm text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-60"
          >
            <Upload size={22} aria-hidden="true" />
            {uploading ? 'Processing image…' : 'Choose an image from your device'}
            <span className="text-xs text-ink-faint">JPG, PNG or WebP up to 8 MB. Large images are resized.</span>
          </button>
        </div>
      )}

      {tab === 'url' && (
        <form onSubmit={onUrl} className="space-y-4">
          <Field label="Image URL">
            {(p) => <Input {...p} type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://images.example.com/photo.jpg" />}
          </Field>
          <Field label="Describe the image (alt text)">
            {(p) => <Input {...p} value={alt} onChange={(e) => setAlt(e.target.value)} />}
          </Field>
          <div className="flex justify-end">
            <Button type="submit">Use this image</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
