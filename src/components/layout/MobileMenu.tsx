import { Bell, Bookmark, LayoutDashboard, LogOut, PenLine, Settings, UserRound, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { TOPICS } from '@/content/topics';
import { useAuth } from '@/features/auth/auth-context';
import { ThemeSegmented } from '@/features/theme/ThemeToggle';
import { cn } from '@/lib/cn';

const PRIMARY = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/topics', label: 'Topics' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/** Full-height sheet for small screens. Radix Dialog handles focus trap and Escape. */
export function MobileMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { status, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const close = () => onOpenChange(false);

  const handleSignOut = async () => {
    close();
    await signOut();
    toast.success('Signed out. See you soon.');
    void navigate('/');
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-press/60 md:hidden" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto border-l border-rule bg-paper shadow-pop data-[state=open]:animate-[fade-up_0.25s_ease-out] md:hidden">
          <div className="flex h-16 items-center justify-between border-b border-rule px-5">
            <Dialog.Title className="eyebrow text-ink-muted">Menu</Dialog.Title>
            <Dialog.Description className="sr-only">Site navigation and account links</Dialog.Description>
            <Dialog.Close aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-ink hover:bg-accent-soft">
              <X size={20} />
            </Dialog.Close>
          </div>

          <nav aria-label="Mobile" className="px-5 pt-6">
            <ul className="space-y-1">
              {PRIMARY.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      cn('block py-1.5 font-serif text-[1.75rem] leading-tight font-medium', isActive ? 'text-accent-text' : 'text-ink')
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <p className="eyebrow mt-8 mb-3 text-ink-muted">Topics</p>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <Link
                  key={t.slug}
                  to={`/topics/${t.slug}`}
                  onClick={close}
                  className="rounded-full border border-rule-strong px-3 py-1 font-sans text-sm text-ink-muted hover:border-ink hover:text-ink"
                >
                  {t.name}
                </Link>
              ))}
            </div>
          </nav>

          <div className="mt-8 border-t border-rule px-5 py-6">
            {status === 'authenticated' ? (
              <>
                {profile && (
                  <div className="mb-4 flex items-center gap-3">
                    <Avatar name={profile.name} src={profile.avatarUrl} size="md" alt="" />
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-ink">{profile.name}</p>
                      <p className="truncate font-sans text-xs text-ink-muted">@{profile.username}</p>
                    </div>
                  </div>
                )}
                <ul className="space-y-0.5">
                  <SheetLink to="/write" icon={<PenLine size={17} />} onClick={close}>Write a story</SheetLink>
                  {profile && (
                    <SheetLink to={`/writers/${profile.username}`} icon={<UserRound size={17} />} onClick={close}>Your profile</SheetLink>
                  )}
                  <SheetLink to="/dashboard" icon={<LayoutDashboard size={17} />} onClick={close}>Your stories</SheetLink>
                  <SheetLink to="/notifications" icon={<Bell size={17} />} onClick={close}>Notifications</SheetLink>
                  <SheetLink to="/saved" icon={<Bookmark size={17} />} onClick={close}>Saved</SheetLink>
                  <SheetLink to="/settings" icon={<Settings size={17} />} onClick={close}>Settings</SheetLink>
                  <li>
                    <button type="button" onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-sm py-2.5 font-sans text-[0.9375rem] text-ink hover:text-accent-text">
                      <LogOut size={17} className="text-ink-muted" /> Sign out
                    </button>
                  </li>
                </ul>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Button asChild variant="secondary">
                  <Link to="/login" onClick={close}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/signup" onClick={close}>Start writing</Link>
                </Button>
              </div>
            )}
          </div>

          <div className="mt-auto border-t border-rule px-5 py-5">
            <p className="eyebrow mb-3 text-ink-muted">Appearance</p>
            <ThemeSegmented />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SheetLink({ to, icon, children, onClick }: { to: string; icon: ReactNode; children: ReactNode; onClick: () => void }) {
  return (
    <li>
      <Link to={to} onClick={onClick} className="flex items-center gap-3 rounded-sm py-2.5 font-sans text-[0.9375rem] text-ink hover:text-accent-text">
        <span className="text-ink-muted">{icon}</span>
        {children}
      </Link>
    </li>
  );
}
