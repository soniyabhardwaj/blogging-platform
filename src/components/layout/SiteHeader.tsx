import { Menu as MenuIcon, PenLine, Search } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Kbd } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { useAuth } from '@/features/auth/auth-context';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { useHotkey, useScrolled } from '@/hooks';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { UserMenu } from './UserMenu';

// Loaded on first open: most visitors never need the code for these dialogs.
const SearchDialog = lazy(() => import('@/features/explore/SearchDialog').then((m) => ({ default: m.SearchDialog })));
const MobileMenu = lazy(() => import('./MobileMenu').then((m) => ({ default: m.MobileMenu })));

const NAV_LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/topics', label: 'Topics' },
  { to: '/about', label: 'About' },
];

export function SiteHeader() {
  const { status } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Once opened, keep the dialog mounted so its close animation and state work normally.
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const openSearch = () => {
    setSearchLoaded(true);
    setSearchOpen(true);
  };
  const openMenu = () => {
    setMenuLoaded(true);
    setMenuOpen(true);
  };
  const scrolled = useScrolled();
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);

  // Press "/" anywhere (outside a text field) to search.
  useHotkey('/', openSearch);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 border-b bg-paper/92 backdrop-blur-md transition-colors duration-200 supports-[backdrop-filter]:bg-paper/80',
        scrolled ? 'border-rule' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center gap-4">
        <div className="flex items-center gap-3">
          <Logo />
        </div>

        <nav aria-label="Main" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'relative rounded-sm px-3 py-2 font-sans text-sm font-medium transition-colors',
                      isActive ? 'text-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:bg-accent' : 'text-ink-muted hover:text-ink',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-9 items-center gap-2 rounded-sm border border-rule-strong pr-1.5 pl-3 font-sans text-sm text-ink-muted transition-colors hover:border-ink hover:text-ink lg:inline-flex"
          >
            <Search size={15} aria-hidden="true" />
            <span className="pr-6">Search stories</span>
            <Kbd>/</Kbd>
          </button>
          <IconButton
            label="Search"
            className="lg:hidden"
            onClick={openSearch}
            icon={<Search size={19} strokeWidth={1.75} />}
          />
          <ThemeToggle />

          {status === 'authenticated' && (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/write">
                  <PenLine size={15} aria-hidden="true" />
                  Write
                </Link>
              </Button>
              <NotificationBell />
              <div className="hidden md:block">
                <UserMenu />
              </div>
            </>
          )}
          {status === 'guest' && (
            <div className="hidden items-center gap-1 md:flex">
              <Button asChild variant="ghost" size="sm">
                <Link to={`/login?next=${next}`}>Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Start writing</Link>
              </Button>
            </div>
          )}
          {status === 'loading' && <div className="hidden h-8 w-24 md:block" aria-hidden="true" />}

          <IconButton
            label="Open menu"
            className="md:hidden"
            onClick={openMenu}
            icon={<MenuIcon size={20} strokeWidth={1.75} />}
            aria-expanded={menuOpen}
            showTooltip={false}
          />
        </div>
      </div>

      <Suspense fallback={null}>
        {searchLoaded && <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />}
        {menuLoaded && <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />}
      </Suspense>
    </header>
  );
}
