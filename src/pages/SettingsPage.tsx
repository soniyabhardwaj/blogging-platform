import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Camera, Check, LogOut, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CharacterCount, Field, Input, Textarea } from '@/components/ui/Field';
import { PageLoader, Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/auth-context';
import { useUpdateProfile } from '@/features/profile/hooks';
import { ThemeSegmented } from '@/features/theme/ThemeToggle';
import { useDebounce } from '@/hooks';
import { normalizeUsername, profileSchema, type ProfileValues } from '@/lib/validation';
import { errorMessage, isAppError, services } from '@/services';
import type { Profile } from '@/types/domain';

export default function SettingsPage() {
  const { profile } = useAuth();
  const [params] = useSearchParams();
  const welcome = params.get('welcome') === '1';
  if (!profile) return <PageLoader label="Loading your settings" />;

  return (
    <>
      <title>Settings · INK & SOUL</title>
      <div className="container-page pt-12 md:pt-16">
        <header className="border-b border-rule pb-8">
          <p className="eyebrow text-ink-muted">Settings</p>
          <h1 className="mt-3 font-serif text-headline-xl font-medium text-ink">{welcome ? 'Set up your profile.' : 'Your account'}</h1>
          {welcome && (
            <p className="mt-3 max-w-xl font-sans text-[0.9375rem] text-ink-muted">
              Readers decide whether to follow you in a few seconds. A clear photo, a one-line headline and a short bio make all the difference. You can skip this and come back later.
            </p>
          )}
        </header>

        <div className="grid gap-12 pt-10 lg:grid-cols-12">
          <nav aria-label="Settings sections" className="hidden lg:col-span-3 lg:block">
            <ul className="sticky top-24 space-y-1 font-sans text-sm">
              {[
                ['#profile', 'Profile'],
                ['#appearance', 'Appearance'],
                ['#account', 'Account'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="block rounded-sm px-3 py-2 text-ink-muted hover:bg-accent-soft hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-16 lg:col-span-8">
            <ProfileForm profile={profile} welcome={welcome} />
            <AppearanceSection />
            <AccountSection />
          </div>
        </div>
      </div>
    </>
  );
}

function SectionHeader({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <div className="mb-6 border-t-2 border-ink pt-3">
      <h2 id={id} className="scroll-mt-24 eyebrow text-ink">{title}</h2>
      {description && <p className="mt-2 font-sans text-sm text-ink-muted">{description}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ProfileForm({ profile, welcome }: { profile: Profile; welcome: boolean }) {
  const update = useUpdateProfile();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isDirty, isSubmitting },
    reset,
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: {
      name: profile.name,
      username: profile.username,
      headline: profile.headline,
      bio: profile.bio,
      location: profile.location ?? '',
      website: profile.links.website ?? '',
      twitter: profile.links.twitter ?? '',
      github: profile.links.github ?? '',
      linkedin: profile.links.linkedin ?? '',
    },
  });

  const bio = useWatch({ control, name: 'bio' });
  const username = useWatch({ control, name: 'username' });
  const debouncedUsername = useDebounce(username, 400);
  // Live username availability check (skipped when unchanged, invalid, or still typing).
  const candidate = normalizeUsername(debouncedUsername);
  const shouldCheck = candidate !== profile.username && candidate === debouncedUsername && candidate.length >= 3;
  const check = useQuery({
    queryKey: ['profiles', 'username-available', candidate],
    queryFn: () => services.profiles.isUsernameAvailable(candidate),
    enabled: shouldCheck,
    staleTime: 10_000,
  });
  const availability: 'idle' | 'checking' | 'available' | 'taken' = !shouldCheck
    ? 'idle'
    : check.isFetching
      ? 'checking'
      : check.data === true
        ? 'available'
        : check.data === false
          ? 'taken'
          : 'idle';

  const onAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      setAvatarUrl(await services.media.uploadImage(file, 'avatar'));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onSubmit = async (values: ProfileValues) => {
    if (availability === 'taken') {
      setError('username', { message: 'That username is taken.' });
      return;
    }
    try {
      const saved = await update.mutateAsync({
        name: values.name,
        username: values.username,
        headline: values.headline,
        bio: values.bio,
        location: values.location,
        avatarUrl,
        links: {
          website: values.website || undefined,
          twitter: values.twitter.replace(/^@/, '') || undefined,
          github: values.github.replace(/^@/, '') || undefined,
          linkedin: values.linkedin.replace(/^@/, '') || undefined,
        },
      });
      reset(values);
      toast.success('Profile saved.', {
        action: { label: 'View profile', onClick: () => navigate(`/writers/${saved.username}`) },
      });
      if (welcome) void navigate(`/writers/${saved.username}`);
    } catch (error) {
      if (isAppError(error) && error.field === 'username') setError('username', { message: error.message });
      else toast.error(errorMessage(error));
    }
  };

  const avatarChanged = avatarUrl !== profile.avatarUrl;

  return (
    <section aria-labelledby="profile">
      <SectionHeader id="profile" title="Profile" description="This is how you appear on your stories, responses and profile page." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="flex items-center gap-5">
          <Avatar name={profile.name} src={avatarUrl} size="xl" />
          <div className="space-y-2">
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" id="avatar-upload" onChange={(e) => onAvatar(e.target.files?.[0])} />
            <Button variant="secondary" size="sm" loading={uploading} leftIcon={<Camera size={14} />} onClick={() => fileRef.current?.click()}>
              {avatarUrl ? 'Change photo' : 'Upload photo'}
            </Button>
            {avatarUrl && (
              <Button variant="ghost" size="sm" leftIcon={<X size={14} />} onClick={() => setAvatarUrl(null)}>
                Remove
              </Button>
            )}
            <p className="font-sans text-xs text-ink-muted">JPG, PNG or WebP, up to 8 MB. Resized automatically.</p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Name" error={errors.name?.message}>
            {(p) => <Input autoComplete="name" {...p} {...register('name')} />}
          </Field>
          <Field
            label="Username"
            error={errors.username?.message ?? (availability === 'taken' ? 'That username is taken.' : undefined)}
            hint={
              availability === 'checking' ? (
                <span className="inline-flex items-center gap-1.5"><Spinner size={12} /> Checking availability…</span>
              ) : availability === 'available' ? (
                <span className="inline-flex items-center gap-1.5 text-success"><Check size={13} /> Available</span>
              ) : (
                `inkandsoul.app/writers/${username || 'you'}`
              )
            }
          >
            {(p) => <Input autoComplete="username" autoCapitalize="none" spellCheck={false} {...p} {...register('username', { setValueAs: (v: string) => v.toLowerCase() })} />}
          </Field>
        </div>

        <Field label="Headline" hint="One line, like “Product designer at a fintech startup”." error={errors.headline?.message}>
          {(p) => <Input maxLength={80} {...p} {...register('headline')} />}
        </Field>

        <Field label="Bio" error={errors.bio?.message} aside={<CharacterCount value={bio.length} max={280} />}>
          {(p) => <Textarea rows={4} placeholder="What do you write about, and why should someone read it?" {...p} {...register('bio')} />}
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Location" error={errors.location?.message}>
            {(p) => <Input placeholder="City, Country" {...p} {...register('location')} />}
          </Field>
          <Field label="Website" error={errors.website?.message}>
            {(p) => <Input type="url" placeholder="https://" {...p} {...register('website')} />}
          </Field>
          <Field label="X / Twitter" error={errors.twitter?.message}>
            {(p) => <Input placeholder="@handle" {...p} {...register('twitter')} />}
          </Field>
          <Field label="GitHub" error={errors.github?.message}>
            {(p) => <Input placeholder="username" {...p} {...register('github')} />}
          </Field>
          <Field label="LinkedIn" error={errors.linkedin?.message}>
            {(p) => <Input placeholder="profile-name" {...p} {...register('linkedin')} />}
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty && !avatarChanged}>
            Save profile
          </Button>
          <Button asChild variant="ghost">
            <Link to={`/writers/${profile.username}`}>{welcome ? 'Skip for now' : 'View public profile'}</Link>
          </Button>
          {(isDirty || avatarChanged) && <span className="font-sans text-[0.8125rem] text-ink-muted">You have unsaved changes.</span>}
        </div>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function AppearanceSection() {
  return (
    <section aria-labelledby="appearance">
      <SectionHeader id="appearance" title="Appearance" description="Choose a theme, or follow your device’s setting." />
      <ThemeSegmented />
    </section>
  );
}

function AccountSection() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <section aria-labelledby="account">
      <SectionHeader id="account" title="Account" />
      <dl className="divide-y divide-rule border-y border-rule font-sans text-sm">
        <div className="flex justify-between gap-4 py-4">
          <dt className="text-ink-muted">Email</dt>
          <dd className="text-ink">{session?.email}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-ink-muted">Password</dt>
          <dd>
            <Link to="/forgot-password" className="font-medium text-ink underline decoration-accent-text underline-offset-4 hover:text-accent-text">
              Reset password
            </Link>
          </dd>
        </div>
      </dl>
      <Button
        variant="secondary"
        className="mt-6"
        leftIcon={<LogOut size={15} />}
        onClick={async () => {
          // Leave the protected page first, so the guard doesn't bounce us to /login.
          await navigate('/');
          await signOut();
          toast.success('Signed out. See you soon.');
        }}
      >
        Sign out
      </Button>
    </section>
  );
}
