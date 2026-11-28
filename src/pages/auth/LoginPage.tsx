import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field, Input, PasswordInput } from '@/components/ui/Field';
import { DEMO_ACCOUNT } from '@/content/writers';
import { useAuth } from '@/features/auth/auth-context';
import { safeRedirect } from '@/lib/safeRedirect';
import { loginSchema, type LoginValues } from '@/lib/validation';
import { appMode, errorMessage } from '@/services';
import { AuthLayout } from './AuthLayout';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeRedirect(params.get('next'));
  const [formError, setFormError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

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

  const useDemo = async () => {
    setFormError(null);
    setDemoLoading(true);
    try {
      await signIn({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
      complete();
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <>
      <title>Sign in · INKSPACE</title>
      <AuthLayout
        eyebrow="Welcome back"
        title="Sign in to keep reading."
        subtitle="Pick up where you left off: your saved stories, drafts and the writers you follow."
        footer={
          <>
            New to INKSPACE?{' '}
            <Link to={`/signup${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent">
              Create an account
            </Link>
          </>
        }
      >
        {appMode === 'demo' && (
          <div className="mb-8 rounded-sm border border-rule bg-paper-raised p-4">
            <p className="font-sans text-sm text-ink">
              <strong className="font-semibold">Just looking around?</strong> Sign in as Lena Marsh, a demo writer with published stories and drafts.
            </p>
            <Button variant="secondary" size="sm" className="mt-3" loading={demoLoading} leftIcon={<Sparkles size={14} />} onClick={useDemo}>
              Explore with the demo account
            </Button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {formError && (
            <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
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
