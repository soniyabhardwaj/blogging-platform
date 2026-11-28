import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/lib/validation';
import { appMode, errorMessage, services } from '@/services';
import { AuthLayout } from './AuthLayout';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState<{ email: string; demoLink?: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    setFormError(null);
    try {
      const result = await services.auth.requestPasswordReset(email);
      setSent({ email, demoLink: result.demoResetLink });
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  return (
    <>
      <title>Reset your password · INKSPACE</title>
      <AuthLayout
        eyebrow="Password reset"
        title={sent ? 'Check your inbox.' : 'Forgot your password?'}
        subtitle={
          sent
            ? null
            : 'Enter the email you signed up with and we’ll send you a link to choose a new password.'
        }
        footer={
          <Link to="/login" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent">
            Back to sign in
          </Link>
        }
      >
        {sent ? (
          <div role="status" className="space-y-5">
            <div className="flex gap-4 rounded-sm border border-rule bg-paper-raised p-5">
              <MailCheck size={22} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
              <p className="font-sans text-[0.9375rem] leading-relaxed text-ink">
                If an account exists for <strong>{sent.email}</strong>, a reset link is on its way. It expires in 30 minutes.
              </p>
            </div>
            {appMode === 'demo' && (
              <div className="rounded-sm border border-dashed border-rule-strong p-5">
                <p className="eyebrow text-accent">Demo mode</p>
                {sent.demoLink ? (
                  <>
                    <p className="mt-2 font-sans text-sm text-ink-muted">No email is sent in demo mode. Here’s the link that would have arrived:</p>
                    <Button asChild variant="secondary" size="sm" className="mt-3">
                      <Link to={sent.demoLink}>Open reset link</Link>
                    </Button>
                  </>
                ) : (
                  <p className="mt-2 font-sans text-sm text-ink-muted">
                    No demo account uses that email. (In Live mode we’d show the same message either way, so nobody can check which emails are registered.)
                  </p>
                )}
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={() => setSent(null)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {formError && (
              <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
                {formError}
              </p>
            )}
            <Field label="Email" error={errors.email?.message}>
              {(p) => <Input type="email" autoComplete="email" placeholder="you@example.com" {...p} {...register('email')} />}
            </Field>
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Send reset link
            </Button>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
