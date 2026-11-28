import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { newsletterSchema, type NewsletterValues } from '@/lib/validation';
import { errorMessage, services } from '@/services';

/** Email capture with validation, loading, success and "already subscribed" states. */
export function NewsletterForm({ tone = 'inverse' }: { tone?: 'inverse' | 'default' }) {
  const [done, setDone] = useState<null | 'subscribed' | 'already_subscribed'>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema), defaultValues: { email: '' } });

  const onSubmit = async (values: NewsletterValues) => {
    try {
      const result = await services.engagement.subscribeNewsletter(values.email);
      setDone(result);
      reset();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const inverse = tone === 'inverse';

  if (done) {
    return (
      <div role="status" className={cn('flex items-start gap-3 font-sans', inverse ? 'text-paper' : 'text-ink')}>
        <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full', inverse ? 'bg-paper text-ink' : 'bg-ink text-paper')}>
          <Check size={15} />
        </span>
        <div>
          <p className="font-medium">{done === 'subscribed' ? 'You’re on the list.' : 'You’re already subscribed.'}</p>
          <p className={cn('mt-1 text-sm', inverse ? 'text-paper/70' : 'text-ink-muted')}>
            {done === 'subscribed'
              ? 'The next Sunday Letter will arrive at the end of the week. (Demo mode: no email is actually sent.)'
              : 'Good taste. The Sunday Letter will keep arriving as usual.'}
          </p>
          <button type="button" onClick={() => setDone(null)} className={cn('mt-2 text-sm underline underline-offset-4', inverse ? 'text-paper/80 hover:text-paper' : 'text-ink-muted hover:text-ink')}>
            Subscribe another address
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'newsletter-error' : undefined}
          {...register('email')}
          className={cn(
            'h-12 w-full rounded-sm border px-4 font-sans text-[0.9375rem] outline-none transition-colors',
            inverse
              ? 'border-paper/30 bg-transparent text-paper placeholder:text-paper/50 focus-visible:border-paper'
              : 'border-rule-strong bg-paper-raised text-ink placeholder:text-ink-faint focus-visible:border-ink',
            errors.email && (inverse ? 'border-accent' : 'border-danger'),
          )}
        />
        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className={cn('shrink-0', inverse && 'bg-paper text-ink hover:bg-paper/85')}
        >
          Subscribe
        </Button>
      </div>
      {errors.email && (
        <p id="newsletter-error" role="alert" className={cn('mt-2 flex items-center gap-2 font-sans text-sm', inverse ? 'text-paper' : 'text-danger')}>
          {inverse && <span aria-hidden="true" className="h-px w-4 bg-accent" />}
          {errors.email.message}
        </p>
      )}
    </form>
  );
}
