import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/Field';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/cn';
import { safeRedirect } from '@/lib/safeRedirect';
import { passwordRules, signupSchema, type SignupValues } from '@/lib/validation';
import { appMode, errorMessage, isAppError } from '@/services';
import { AuthLayout } from './AuthLayout';

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
    mode: 'onTouched',
  });
  const password = watch('password');

  const onSubmit = async (values: SignupValues) => {
    setFormError(null);
    try {
      await signUp(values);
      toast.success(`Welcome to INKSPACE, ${values.name.split(' ')[0]}.`, {
        description: 'Add a photo and a short bio so readers know who you are.',
      });
      const next = params.get('next');
      void navigate(next ? safeRedirect(next) : '/settings?welcome=1', { replace: true });
    } catch (error) {
      if (isAppError(error) && error.field === 'email') setError('email', { message: error.message });
      else setFormError(errorMessage(error));
    }
  };

  return (
    <>
      <title>Create your account · INKSPACE</title>
      <AuthLayout
        eyebrow="Join INKSPACE"
        title="Write something worth reading."
        subtitle="Free to read, free to write. Follow writers you trust, save stories for later and publish when you’re ready."
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent">
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {formError && (
            <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
              {formError}
            </p>
          )}
          <Field label="Full name" error={errors.name?.message}>
            {(p) => <Input autoComplete="name" placeholder="Ada Lovelace" {...p} {...register('name')} />}
          </Field>
          <Field label="Email" error={errors.email?.message}>
            {(p) => <Input type="email" autoComplete="email" placeholder="you@example.com" {...p} {...register('email')} />}
          </Field>
          <Field label="Password" error={errors.password?.message}>
            {(p) => <PasswordInput autoComplete="new-password" {...p} {...register('password')} />}
          </Field>

          <ul className="grid gap-1.5 font-sans text-[0.8125rem] sm:grid-cols-3" aria-label="Password requirements">
            {passwordRules.map((rule) => {
              const ok = rule.test(password);
              return (
                <li key={rule.id} className={cn('flex items-center gap-1.5 transition-colors', ok ? 'text-success' : 'text-ink-muted')}>
                  <span className={cn('flex h-4 w-4 items-center justify-center rounded-full border', ok ? 'border-success bg-success text-paper' : 'border-rule-strong')}>
                    {ok && <Check size={10} strokeWidth={3} aria-hidden="true" />}
                  </span>
                  {rule.label}
                  <span className="sr-only">{ok ? '(met)' : '(not met)'}</span>
                </li>
              );
            })}
          </ul>

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Create account
          </Button>
          {appMode === 'demo' && (
            <p className="font-sans text-xs leading-relaxed text-ink-muted">
              Demo mode: your account is stored in this browser only and never leaves your device.
            </p>
          )}
        </form>
      </AuthLayout>
    </>
  );
}
