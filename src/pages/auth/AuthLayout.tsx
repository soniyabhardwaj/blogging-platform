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
      <aside className="relative hidden overflow-hidden lg:col-span-5 lg:block">
        <CoverImage
          src={unsplash('1507842217343-583bb7270b66')}
          alt="Floor-to-ceiling bookshelves in a quiet library"
          ratio={4 / 5}
          widths={[600, 900]}
          sizes="40vw"
          priority
          className="h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <figure className="absolute inset-x-0 bottom-0 p-8 text-white">
          <blockquote className="font-serif text-2xl leading-snug italic">
            “A good essay asks you to stay. It rewards rereading.”
          </blockquote>
          <figcaption className="mt-4 font-sans text-sm text-white/75">Inès Carvalho, In Praise of the Slow Internet</figcaption>
        </figure>
      </aside>

      <section className="flex flex-col justify-center lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
        <p className="eyebrow text-ink-muted">{eyebrow}</p>
        <h1 className="mt-4 font-serif text-headline-l font-medium text-ink">{title}</h1>
        {subtitle && <div className="mt-3 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{subtitle}</div>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t border-rule pt-6 font-sans text-sm text-ink-muted">{footer}</div>}
      </section>
    </div>
  );
}
