import { Bell, Bookmark, LayoutDashboard, LogOut, PenLine, Settings, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/components/ui/Menu';
import { useAuth } from '@/features/auth/auth-context';

export function UserMenu() {
  const { profile, session, signOut } = useAuth();
  const navigate = useNavigate();
  if (!session) return null;
  const name = profile?.name ?? 'Your account';

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out. See you soon.');
    void navigate('/');
  };

  return (
    <Menu>
      <MenuTrigger
        aria-label="Open account menu"
        className="rounded-full transition-opacity hover:opacity-85 focus-visible:outline-offset-4"
      >
        <Avatar name={name} src={profile?.avatarUrl} size="sm" alt="" />
      </MenuTrigger>
      <MenuContent className="w-60">
        <MenuLabel>
          <p className="truncate font-sans text-sm font-semibold text-ink">{name}</p>
          <p className="truncate font-sans text-xs text-ink-muted">{session.email}</p>
        </MenuLabel>
        <MenuSeparator />
        {profile && (
          <MenuItem icon={<UserRound />} onSelect={() => navigate(`/writers/${profile.username}`)}>
            Your profile
          </MenuItem>
        )}
        <MenuItem icon={<LayoutDashboard />} onSelect={() => navigate('/dashboard')}>
          Your stories
        </MenuItem>
        <MenuItem icon={<Bell />} onSelect={() => navigate('/notifications')}>
          Notifications
        </MenuItem>
        <MenuItem icon={<Bookmark />} onSelect={() => navigate('/saved')}>
          Saved
        </MenuItem>
        <MenuItem icon={<PenLine />} onSelect={() => navigate('/write')}>
          Write a story
        </MenuItem>
        <MenuItem icon={<Settings />} onSelect={() => navigate('/settings')}>
          Settings
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<LogOut />} onSelect={handleSignOut}>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
