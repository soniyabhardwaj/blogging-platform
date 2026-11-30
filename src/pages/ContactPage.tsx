import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { CharacterCount, Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useAuth } from '@/features/auth/auth-context';
import { contactSchema, type ContactValues } from '@/lib/validation';
import { errorMessage, services } from '@/services';

const FAQ = [
  {
    q: 'Is INK & SOUL free to use?',
    a: 'Yes. Reading, writing, publishing and responding are all free. There is no paywall on stories.',
  },
  {
    q: 'Can I publish something I’ve already posted elsewhere?',
    a: 'Absolutely. Republishing your own work is welcome. Add a line at the end noting where it first appeared.',
  },
  {
    q: 'How do I delete a story or my account?',
    a: 'Stories can be unpublished or deleted from your dashboard at any time. For account deletion, send us a message using the form.',
  },
];

export default function ContactPage() {
  const { profile, session } = useAuth();
  const [sent, setSent] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: profile?.name ?? '', email: session?.email ?? '', topic: 'general', message: '' },
  });
  const message = useWatch({ control, name: 'message' });

  const onSubmit = async (values: ContactValues) => {
    try {
      await services.engagement.sendContactMessage(values);
      setSent(values.name.split(' ')[0] ?? values.name);
      reset({ ...values, message: '' });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <title>Contact · INK & SOUL</title>
      <div className="container-page grid gap-16 pt-12 md:pt-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow text-ink-muted">Contact</p>
          <h1 className="mt-5 font-serif text-headline-xl font-medium text-ink">Write to the editors.</h1>
          <p className="mt-5 font-serif text-standfirst text-ink-muted">
            Questions about publishing, feedback on the product, or an idea for a story: a real person reads every message.
          </p>

          <div className="mt-12">
            <h2 className="eyebrow border-t-2 border-ink pt-3 text-ink">Common questions</h2>
            <div className="mt-2 divide-y divide-rule border-b border-rule">
              {FAQ.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <ChevronDown size={18} className="shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-sm border border-rule bg-paper-raised p-6 md:p-10">
            {sent ? (
              <div role="status" className="py-8 text-center">
                <CheckCircle2 size={36} strokeWidth={1.5} className="mx-auto text-success" aria-hidden="true" />
                <h2 className="mt-5 font-serif text-headline-m font-medium text-ink">Thank you, {sent}.</h2>
                <p className="mx-auto mt-3 max-w-sm font-sans text-[0.9375rem] text-ink-muted">
                  Your message is with the editors. We usually reply within two working days.
                </p>
                <div className="mt-8 flex justify-center gap-3">
                  <Button variant="secondary" onClick={() => setSent(null)}>Send another message</Button>
                  <Button asChild>
                    <Link to="/explore">Keep reading</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Your name" error={errors.name?.message}>
                    {(p) => <Input autoComplete="name" {...p} {...register('name')} />}
                  </Field>
                  <Field label="Email" error={errors.email?.message}>
                    {(p) => <Input type="email" autoComplete="email" {...p} {...register('email')} />}
                  </Field>
                </div>
                <Field label="What’s it about?" error={errors.topic?.message}>
                  {(p) => (
                    <Select {...p} {...register('topic')}>
                      <option value="general">General question</option>
                      <option value="writing">Writing & publishing</option>
                      <option value="partnership">Partnerships</option>
                      <option value="support">Report a problem</option>
                    </Select>
                  )}
                </Field>
                <Field label="Message" error={errors.message?.message} aside={<CharacterCount value={message.length} max={2000} />}>
                  {(p) => <Textarea rows={7} placeholder="Tell us what’s on your mind…" {...p} {...register('message')} />}
                </Field>
                <Button type="submit" size="lg" className="w-full sm:w-auto" loading={isSubmitting}>
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
