import { Check, Plus } from 'lucide-react';
import { Button, type ButtonSize } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/cn';
import type { Profile } from '@/types/domain';
import { useIsFollowing, useRequireSignIn, useToggleFollow } from './hooks';

/** Follow / Following toggle. Hidden on your own profile. */
export function FollowButton({ profile, size = 'sm', className }: { profile: Pick<Profile, 'id' | 'name'>; size?: ButtonSize; className?: string }) {
  const { session } = useAuth();
  const { data: following = false, isLoading } = useIsFollowing(profile.id);
  const toggle = useToggleFollow(profile);
  const requireSignIn = useRequireSignIn();

  if (session?.userId === profile.id) return null;

  return (
    <Button
      size={size}
      variant={following ? 'secondary' : 'primary'}
      aria-pressed={following}
      disabled={isLoading}
      className={cn('min-w-[6.5rem]', className)}
      leftIcon={following ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
      onClick={() => {
        if (!requireSignIn(`Sign in to follow ${profile.name}.`)) return;
        toggle.mutate(!following);
      }}
    >
      {following ? 'Following' : 'Follow'}
      <span className="sr-only"> {profile.name}</span>
    </Button>
  );
}
