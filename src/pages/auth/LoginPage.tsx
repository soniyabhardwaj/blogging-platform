import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/Field';
import { useAuth } from '@/features/auth/auth-context';
import { safeRedirect } from '@/lib/safeRedirect';
import { loginSchema, type LoginValues } from '@/lib/validation';
import { errorMessage } from '@/services';
import { AuthLayout } from './AuthLayout';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeRedirect(params.get('next'));
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const complete = () => {
    toast.success('Welcome back.');
    void navigate(next, { replace: true });
  };

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await signIn(values);
      complete();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  return (
    <>
      <title>Sign in · INK & SOUL</title>
      <AuthLayout
        eyebrow="Welcome back"
        title="Sign in to keep reading."
        subtitle="Pick up where you left off: your saved stories, drafts and the writers you follow."
        footer={
          <>
            New to INK & SOUL?{' '}
            <Link to={`/signup${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-ink underline decoration-accent-text underline-offset-4 hover:text-accent-text">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {formError && (
            <p role="alert" className="border-l-4 border-danger bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
              {formError}
            </p>
          )}
          <Field label="Email" error={errors.email?.message}>
            {(p) => <Input type="email" autoComplete="email" placeholder="you@example.com" {...p} {...register('email')} />}
          </Field>
          <Field
            label="Password"
            error={errors.password?.message}
            aside={
              <Link to="/forgot-password" className="font-sans text-[0.8125rem] text-ink-muted underline-offset-4 hover:text-ink hover:underline">
                Forgot password?
              </Link>
            }
          >
            {(p) => <PasswordInput autoComplete="current-password" {...p} {...register('password')} />}
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Sign in
          </Button>
        </form>
      </AuthLayout>
    </>
  );
}
