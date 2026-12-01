import type { ReactNode } from 'react';
import { CoverImage } from '@/components/ui/CoverImage';
import { unsplash } from '@/lib/images';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Split layout: an editorial image and quotation beside a focused form. */
export function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="container-page grid min-h-[calc(100dvh-4rem)] gap-12 py-10 lg:grid-cols-12 lg:gap-16 lg:py-14">
      {/* A peach plate: the photograph framed above a pull quote, no overlay needed. */}
      <aside className="hidden border-2 border-ink bg-accent text-accent-ink lg:col-span-5 lg:flex lg:flex-col">
        <CoverImage
          src={unsplash('1507842217343-583bb7270b66')}
          alt="Floor-to-ceiling bookshelves in a quiet library"
          ratio={4 / 3}
          widths={[600, 900]}
          sizes="40vw"
          priority
          className="border-b-2 border-accent-ink"
        />
        <figure className="flex flex-1 flex-col justify-between gap-8 p-8">
          <blockquote className="font-serif text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.12] font-medium tracking-[-0.02em]">
            “A good essay asks you to stay. It rewards rereading.”
          </blockquote>
          <figcaption className="border-t border-accent-ink pt-4 font-mono text-[0.72rem] tracking-wide uppercase">
            Inès Carvalho · In Praise of the Slow Internet
          </figcaption>
        </figure>
      </aside>

      <section className="flex flex-col justify-center lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
        <p className="eyebrow inline-block self-start bg-accent px-3 py-1.5 text-accent-ink">{eyebrow}</p>
        <h1 className="mt-5 font-serif text-headline-xl font-medium text-ink">{title}</h1>
        {subtitle && <div className="mt-3 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{subtitle}</div>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t border-ink pt-6 font-sans text-sm text-ink-muted">{footer}</div>}
      </section>
    </div>
  );
}
