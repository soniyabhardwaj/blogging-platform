import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field, PasswordInput } from '@/components/ui/Field';
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/validation';
import { errorMessage, services } from '@/services';
import { AuthLayout } from './AuthLayout';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '', confirm: '' } });

  if (!token) {
    return (
      <div className="container-page py-16">
        <title>Reset link invalid · INK & SOUL</title>
        <EmptyState
          eyebrow="Password reset"
          title="This reset link is incomplete"
          body="Open the link from your email again, or request a new one."
          action={
            <Button asChild>
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null);
    try {
      await services.auth.resetPassword({ token, password: values.password });
      toast.success('Password updated. Sign in with your new password.');
      void navigate('/login', { replace: true });
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  return (
    <>
      <title>Choose a new password · INK & SOUL</title>
      <AuthLayout eyebrow="Password reset" title="Choose a new password." subtitle="Use at least 8 characters, with a letter and a number.">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {formError && (
            <div role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
              {formError}{' '}
              <Link to="/forgot-password" className="font-medium underline underline-offset-4">
                Request a new link
              </Link>
            </div>
          )}
          <Field label="New password" error={errors.password?.message}>
            {(p) => <PasswordInput autoComplete="new-password" {...p} {...register('password')} />}
          </Field>
          <Field label="Confirm new password" error={errors.confirm?.message}>
            {(p) => <PasswordInput autoComplete="new-password" {...p} {...register('confirm')} />}
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Update password
          </Button>
        </form>
      </AuthLayout>
    </>
  );
}
