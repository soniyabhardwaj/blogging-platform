import { CalendarDays, Globe, MapPin, PenLine, Settings, UserX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryError } from '@/components/ui/QueryError';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { ArticleFeed } from '@/features/articles/ArticleFeed';
import { useAuthorDrafts } from '@/features/articles/hooks';
import { useAuth } from '@/features/auth/auth-context';
import { FollowButton } from '@/features/interactions/FollowButton';
import { useFollowList } from '@/features/activity/hooks';
import { useAuthorStats, useProfile } from '@/features/profile/hooks';
import { cn } from '@/lib/cn';
import { formatLongDate, timeAgo } from '@/lib/date';
import { formatCount } from '@/lib/text';
import type { Profile } from '@/types/domain';

type Tab = 'stories' | 'drafts' | 'followers' | 'following' | 'about';

export default function ProfilePage() {
  const { username } = useParams();
  const { data: profile, isLoading, isError, error, refetch } = useProfile(username);

  if (isLoading) return <ProfileSkeleton />;
  if (isError) {
    return (
      <div className="container-page py-16">
        <QueryError error={error} onRetry={() => refetch()} title="This profile didn’t load" />
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="container-page py-16">
        <title>Writer not found · INK & SOUL</title>
        <EmptyState
          icon={<UserX size={20} />}
          eyebrow="Writer not found"
          title={`There’s no one called @${username} here`}
          body="They may have changed their username. Try searching for their name instead."
          action={
            <Button asChild>
              <Link to="/explore">Explore stories</Link>
            </Button>
          }
        />
      </div>
    );
  }
  return <ProfileView profile={profile} />;
}

function ProfileView({ profile }: { profile: Profile }) {
  const { session } = useAuth();
  const isOwner = session?.userId === profile.id;
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') as Tab | null;
  const tab: Tab =
    requested === 'about' || requested === 'followers' || requested === 'following' || (requested === 'drafts' && isOwner) ? requested : 'stories';
  const stats = useAuthorStats(profile.id);
  const drafts = useAuthorDrafts(profile.id, isOwner);

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'stories', label: 'Stories', count: stats.data?.published },
    ...(isOwner ? [{ id: 'drafts' as const, label: 'Drafts', count: stats.data?.drafts }] : []),
    { id: 'followers', label: 'Followers', count: profile.followersCount },
    { id: 'following', label: 'Following', count: profile.followingCount },
    { id: 'about', label: 'About' },
  ];

  const links = [
    profile.links.website && { href: profile.links.website, label: profile.links.website.replace(/^https?:\/\//, ''), icon: <Globe size={14} /> },
    profile.links.twitter && { href: `https://x.com/${profile.links.twitter.replace(/^@/, '')}`, label: 'X / Twitter' },
    profile.links.github && { href: `https://github.com/${profile.links.github.replace(/^@/, '')}`, label: 'GitHub' },
    profile.links.linkedin && { href: `https://www.linkedin.com/in/${profile.links.linkedin.replace(/^@/, '')}`, label: 'LinkedIn' },
  ].filter(Boolean) as Array<{ href: string; label: string; icon?: ReactNode }>;

  return (
    <>
      <title>{`${profile.name} (@${profile.username}) · INK & SOUL`}</title>
      <meta name="description" content={profile.bio || `Stories by ${profile.name} on INK & SOUL.`} />

      <header className="border-b border-rule">
        <div className="container-page grid gap-8 pt-12 pb-10 md:grid-cols-12 md:pt-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start md:col-span-8">
            <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />
            <div className="min-w-0">
              <h1 className="font-serif text-headline-xl font-medium text-ink">{profile.name}</h1>
              <p className="mt-1 font-sans text-sm text-ink-muted">
                @{profile.username}
                {profile.headline && <> · {profile.headline}</>}
              </p>
              {profile.bio && <p className="mt-4 max-w-xl font-sans text-[1rem] leading-relaxed text-ink">{profile.bio}</p>}
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[0.8125rem] text-ink-muted">
                {profile.location && (
                  <li className="inline-flex items-center gap-1.5">
                    <MapPin size={14} aria-hidden="true" /> {profile.location}
                  </li>
                )}
                <li className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} aria-hidden="true" /> Joined {formatLongDate(profile.joinedAt)}
                </li>
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink ink-link">
                      {l.icon}
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-6 md:col-span-4 md:items-end">
            <div className="flex gap-2">
              {isOwner ? (
                <>
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/settings">
                      <Settings size={14} aria-hidden="true" /> Edit profile
                    </Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/write">
                      <PenLine size={14} aria-hidden="true" /> New story
                    </Link>
                  </Button>
                </>
              ) : (
                <FollowButton profile={profile} size="md" />
              )}
            </div>
            <dl className="grid grid-cols-3 gap-6 border-t border-rule pt-5 text-left md:text-right">
              <Stat label="Followers" value={formatCount(profile.followersCount)} />
              <Stat label="Following" value={formatCount(profile.followingCount)} />
              <Stat label="Likes" value={stats.data ? formatCount(stats.data.totalLikes) : '–'} />
            </dl>
          </div>
        </div>

        <div className="container-page">
          <div role="tablist" aria-label="Profile sections" className="scrollbar-none -mb-px flex gap-6 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                onClick={() => setParams(t.id === 'stories' ? {} : { tab: t.id }, { replace: true })}
                className={cn(
                  'border-b-2 py-3 font-sans text-sm font-medium whitespace-nowrap transition-colors',
                  tab === t.id ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink',
                )}
              >
                {t.label}
                {t.count !== undefined && <span className="ml-1.5 text-ink-faint numerals">{t.count}</span>}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="container-page pt-10">
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="max-w-3xl">
          {tab === 'stories' && (
            <ArticleFeed
              query={{ authorId: profile.id, sort: 'latest' }}
              empty={{
                title: isOwner ? 'You haven’t published yet' : `${profile.name.split(' ')[0]} hasn’t published yet`,
                body: isOwner ? 'Your published stories will appear here. Every writer starts with a first draft.' : 'Follow them to see their first story when it lands.',
                action: isOwner ? (
                  <Button asChild>
                    <Link to="/write">Write your first story</Link>
                  </Button>
                ) : undefined,
              }}
            />
          )}

          {tab === 'drafts' && isOwner && (
            drafts.isLoading ? (
              <SkeletonText lines={4} />
            ) : drafts.isError ? (
              <QueryError error={drafts.error} onRetry={() => drafts.refetch()} />
            ) : drafts.data && drafts.data.length > 0 ? (
              <ul className="divide-y divide-rule border-y border-rule">
                {drafts.data.map((d) => (
                  <li key={d.id} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link to={`/write/${d.id}`} className="font-serif text-headline-s font-semibold text-ink hover:text-accent-text">
                        {d.title || 'Untitled draft'}
                      </Link>
                      <p className="mt-1 flex items-center gap-3 font-sans text-[0.8125rem] text-ink-muted">
                        <StatusBadge status="draft" /> Edited {timeAgo(d.updatedAt)} · {d.wordCount} words
                      </p>
                    </div>
                    <Button asChild variant="secondary" size="sm">
                      <Link to={`/write/${d.id}`}>Continue writing</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No drafts in progress"
                body="Drafts are private until you publish them. Start one whenever an idea arrives."
                action={
                  <Button asChild>
                    <Link to="/write">Start a draft</Link>
                  </Button>
                }
              />
            )
          )}

          {(tab === 'followers' || tab === 'following') && <FollowPanel kind={tab} profile={profile} />}

          {tab === 'about' && (
            <div className="space-y-6">
              <p className="font-sans text-[1.0625rem] leading-relaxed text-ink">
                {profile.bio || `${profile.name} hasn’t written a bio yet.`}
              </p>
              {stats.data && (
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-4">
                  {[
                    ['Stories', stats.data.published],
                    ['Total reads', stats.data.totalViews],
                    ['Likes received', stats.data.totalLikes],
                    ['Responses', stats.data.totalComments],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-paper p-5">
                      <dt className="font-sans text-xs text-ink-muted">{label}</dt>
                      <dd className="mt-1 font-serif text-2xl text-ink numerals">{formatCount(Number(value))}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-sans text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 font-serif text-2xl text-ink numerals">{value}</dd>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="container-page pt-16" aria-busy="true" aria-label="Loading profile">
      <div className="flex gap-6">
        <Skeleton className="h-28 w-28 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="mt-3 h-4 w-48" />
          <SkeletonText lines={2} className="mt-5 max-w-xl" />
        </div>
      </div>
    </div>
  );
}

function FollowPanel({ kind, profile }: { kind: 'followers' | 'following'; profile: Profile }) {
  const { data, isLoading, isError, error, refetch } = useFollowList(kind, profile.id, true);
  if (isError) return <QueryError error={error} onRetry={() => refetch()} />;
  if (isLoading) return <SkeletonText lines={4} />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={kind === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
        body={kind === 'followers' ? `When people follow ${profile.name.split(' ')[0]}, they’ll appear here.` : 'Writers they follow will appear here.'}
      />
    );
  }
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {data.map((p) => (
        <li key={p.id} className="flex items-center gap-4 py-4">
          <Link to={`/writers/${p.username}`} tabIndex={-1} aria-hidden="true">
            <Avatar name={p.name} src={p.avatarUrl} size="md" alt="" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link to={`/writers/${p.username}`} className="font-sans text-sm font-semibold text-ink hover:text-accent-text">
              {p.name}
            </Link>
            <p className="truncate font-sans text-[0.8125rem] text-ink-muted">{p.headline || `@${p.username}`}</p>
          </div>
          <FollowButton profile={p} />
        </li>
      ))}
    </ul>
  );
}
