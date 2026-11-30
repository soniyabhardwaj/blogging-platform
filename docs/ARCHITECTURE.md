# INK & SOUL: Architecture & Implementation Plan

> **2026-11-29:** sections §2 (Demo/Live modes) and §8 (Supabase schema) describe the original plan. The live implementation is the Node.js + SQLite server in `server/` (see D13–D17 and the README).

> Status: **Phase 1, approved** (2026-11-28). This is the reference document for every later phase.
> When a decision changes, update this file in the same commit as the code.

---

## 0. Decision log

| # | Decision | Status |
|---|---|---|
| D1 | Design direction: **"Broadsheet, digitally native"**: warm paper, rich ink, one vermilion accent, Newsreader + Instrument Sans | Approved |
| D2 | Added libraries: TanStack Query, Radix UI primitives, Sonner, Recharts, DOMPurify | Approved |
| D3 | **Demo + Live dual mode** behind one service interface. Demo is built first and fully functional. | Approved |
| D4 | Supabase setup is guided step by step in Phase 3. Only the publishable (anon) key ever reaches the browser. | Approved |
| D5 | App lives directly in `D:\blogging-platform` | Approved |
| D6 | Server data goes through TanStack Query in components, not React Router loaders (see §6.3) | Implemented |
| D7 | ~~TipTap JSON~~ → Article content is stored as **sanitized HTML** (DOMPurify on save *and* render). Rendering JSON would pull TipTap into the reading page; HTML keeps `/stories/*` light | Changed in Phase 2 |
| D8 | Demo images are resized in the browser and stored as data URLs (not IndexedDB); a full disk shows a friendly `quota` error | Phase 2 |
| D9 | Editor uses one optional route `write/:id?`, so the first autosave can change the URL without remounting the editor | Phase 2 |
| D10 | Published stories never autosave; changes go live only on **Update**. Drafts autosave 1.5 s after typing stops | Phase 2 |
| D11 | Added routes beyond the original map: `/topics`, `/tags/:tag`, `/about`, `/contact`. Dashboard is a single page (stats + story table); notifications and analytics charts move to the Supabase phase | Phase 2 |
| D12 | Framer Motion loads lazily (`LazyMotion`) and only where used; the reading progress bar uses a passive scroll listener instead | Phase 2 |
| D13 | **Demo mode removed; real backend added** (2026-11-29). The brief asked for no fake functionality and secure authorization, so a Node.js server with SQLite (`node:sqlite`) replaced browser storage. No new external services; the same service interfaces are kept, with `services/api` as the implementation | Implemented |
| D14 | Supabase dropped for now: a self-contained server needs no third-party account and keeps all security logic visible in the repo (`server/auth.ts`). A hosted database remains possible behind the same interfaces | Decided |
| D15 | Zod schemas in `src/lib/validation.ts` are shared by forms and the server, so client and server rules can't drift apart | Implemented |
| D16 | Fabricated metrics removed: every like, follow, response and read count comes from real rows | Implemented |
| D17 | New palette (ivory, ink, terracotta, sand, sage) with AA-safe "-text" variants; body copy in Instrument Sans, headlines in Newsreader | Implemented |

### Phase 2 status (2026-11-28)

Built and verified in Demo mode: every page in the route map, auth (signup, login, reset, guards), discovery (search, filters, sort, infinite scroll), the reading experience, the editor with publishing, likes, bookmarks, follows, comments, the dashboard, saved stories, settings, About and Contact.
Verification: `tsc` and ESLint clean, 18 Vitest unit tests, and 39 Playwright end-to-end tests against the production build, which fail on any console error.
Not yet built: the Supabase Live mode (Phase 3), notifications, analytics charts and bookmark collections.

---

## 1. Product summary

INK & SOUL is a reading and publishing platform. Readers discover stories, follow writers, like, bookmark
and comment. Writers draft in a distraction-free editor, publish, and track how their work performs.

**Primary users**
- **Reader** (signed out): browses, searches, reads, shares.
- **Member** (signed in): everything above, plus likes, bookmarks, follows, comments, notifications.
- **Writer** (a member who publishes): editor, drafts, dashboard, analytics.

There are no admin or moderation roles in scope. They're listed as future work in the README.

---

## 2. Data modes: Demo and Live

### 2.1 How the mode is chosen

```
src/services/index.ts
  if (env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY) → Live services
  else                                                           → Demo services
```

The rest of the app imports `services` from that one file and **never knows which mode it's in**,
except for `useAppMode()`, which only drives the "Demo mode" badge and demo-only hints.

### 2.2 Layers

```
┌──────────────────────────────────────────────────────────┐
│ pages/            Route screens, composition only        │
├──────────────────────────────────────────────────────────┤
│ features/*/       Components + hooks (useArticle, useLike)│
│                   TanStack Query lives here               │
├──────────────────────────────────────────────────────────┤
│ services/types.ts Interfaces: the contract                │
├───────────────────────────┬──────────────────────────────┤
│ services/demo/            │ services/supabase/            │
│ localStorage + IndexedDB  │ Supabase JS: DB, Auth, Storage│
└───────────────────────────┴──────────────────────────────┘
```

**Rule:** only `services/*` may touch `localStorage`, IndexedDB or the Supabase client.
(Theme preference is the single exception and lives in `features/theme`.)

### 2.3 Demo mode behaviour (honest by design)

| Concern | Demo implementation |
|---|---|
| Persistence | `localStorage` under versioned keys `inkandsoul:v1:<collection>`. A schema version bump re-seeds safely. |
| Uploaded images | IndexedDB (via `idb-keyval`), shown through object URLs. localStorage is too small for images. |
| Auth | Local accounts. Passwords are salted and hashed with Web Crypto (SHA-256). They are **labelled as not real security**, just enough to avoid storing plaintext. A one-click "Explore with the demo account" button is included. |
| Password reset | No email is sent. The UI says so and shows the reset link in-app, clearly marked *Demo*. |
| Latency | A simulated 150–400 ms delay so loading states and skeletons are real and testable. |
| Failure injection | Dev-only: `?demoFail=likes` makes that service throw, for testing error UI. |
| Analytics history | Seeded sample numbers, labelled "Sample data" in the dashboard. Views you generate locally are added on top. |
| Cross-tab | A `storage` event listener invalidates queries, so two tabs stay in sync. |
| Reset | Settings → "Reset demo data" restores the seed. |

The UI shows a persistent but quiet **"Demo mode: saved in this browser only"** badge in the header.
The README includes a feature-by-mode table so nobody can mistake demo for backend.

### 2.4 Secrets and environment variables

| Variable | Where | Safe in browser? |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env.local` | Yes, it's public |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` | **Yes, by design.** The publishable key (shown as the "anon" key on older projects) is meant to be public. Security comes from Row Level Security in the database. |
| Supabase **secret / service_role** key | Supabase dashboard only | **Never.** It must not be given a `VITE_` prefix, put in the repo, or appear in frontend code. INK & SOUL doesn't need it at all. |

- Vite only exposes variables that start with `VITE_`, and **everything it exposes is bundled into public JavaScript**.
- `.env`, `.env.local` and `.env.*.local` are git-ignored from the first commit. Only `.env.example` (with empty values) is committed.
- `src/lib/env.ts` validates env vars with Zod at startup. A half-configured env (a URL but no key) gives a clear error, not a silent fallback.

---

## 3. Tech stack

| Area | Choice | Why |
|---|---|---|
| Build | Vite + React 19 + TypeScript (strict) | Fast dev server, modern React (`<title>`/`<meta>` hoisting, `useOptimistic`) |
| Styling | Tailwind CSS v4 | Design tokens defined once in CSS with `@theme` |
| Routing | React Router v7 (data router, `createBrowserRouter`) | Lazy routes, `useBlocker`, error elements, scroll restoration |
| Server state | TanStack Query v5 | Caching, infinite queries, optimistic updates, retries |
| UI primitives | Radix UI (Dialog, DropdownMenu, Tabs, Tooltip, Popover) | Accessible behaviour; we own 100% of the styling |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) | One schema gives both types and validation |
| Editor | TipTap (StarterKit, Link, Image, Placeholder, CharacterCount, CodeBlockLowlight) | Headless, extensible, JSON output |
| Motion | Framer Motion (`motion` package) | Small, purposeful transitions |
| Icons | Lucide React | Consistent 1.5 px stroke line icons |
| Charts | Recharts | Declarative and themeable |
| Toasts | Sonner | Accessible, minimal |
| Sanitizing | DOMPurify | Prevents XSS when rendering article HTML |
| Utilities | clsx, tailwind-merge, date-fns, idb-keyval | |
| Fonts | `@fontsource-variable/newsreader`, `@fontsource-variable/instrument-sans`, `@fontsource-variable/jetbrains-mono` | Self-hosted, no third-party font request |
| Quality | ESLint (flat config), Prettier (+ Tailwind plugin), Vitest, Testing Library, Playwright (Phase 7) | |
| Backend | Supabase (Postgres, Auth, Storage, Realtime) | Phase 3 onward |
| Hosting | Vercel (SPA rewrite to `index.html`) | Phase 7 |

---

## 4. Folder structure

```
D:\blogging-platform
├─ docs/
│  └─ ARCHITECTURE.md            ← this file
├─ public/                       favicon.svg, og-default.jpg, robots.txt
├─ scripts/
│  └─ check-images.mjs           verifies every seed image URL returns 200
├─ supabase/
│  ├─ migrations/                0001_profiles.sql, 0002_articles.sql, …
│  └─ seed.sql
├─ src/
│  ├─ main.tsx
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ router.tsx              route tree (§6)
│  │  └─ providers.tsx           Query, Theme, Auth, Motion, Toaster, Tooltip
│  ├─ styles/
│  │  ├─ globals.css             @import tailwind, @theme tokens, base layer
│  │  └─ prose.css               article typography
│  ├─ components/
│  │  ├─ ui/                     design-system primitives (§5.7)
│  │  ├─ layout/                 SiteHeader, MobileMenu, Footer, PageContainer,
│  │  │                          DashboardLayout, DashboardSidebar, EditorLayout,
│  │  │                          DemoModeBadge, SkipLink
│  │  └─ feedback/               ErrorBoundary, RouteErrorPage, RequireAuth, GuestOnly
│  ├─ features/
│  │  ├─ auth/                   AuthProvider, useAuth, LoginForm, SignupForm,
│  │  │                          ForgotPasswordForm, ResetPasswordForm, schemas.ts
│  │  ├─ articles/               cards/{LeadStory,NumberedStory,StoryRow,StoryBrief,StoryTile}.tsx
│  │  │                          ArticleBody, ArticleHeader, ReadingProgress, ShareMenu,
│  │  │                          RelatedStories, hooks/
│  │  ├─ explore/                SearchField, TopicFilter, SortMenu, useExploreParams
│  │  ├─ editor/                 Editor, Toolbar, FormatBubble, CoverUploader, TagInput,
│  │  │                          SeoPanel, PublishDialog, ShortcutSheet, extensions.ts,
│  │  │                          useAutosave, useUnsavedChangesGuard
│  │  ├─ profile/                ProfileHeader, ProfileTabs, FollowList, EditProfileForm,
│  │  │                          AuthorStats, OnboardingForm
│  │  ├─ interactions/           LikeButton, BookmarkButton, FollowButton, hooks/
│  │  ├─ comments/               CommentSection, CommentThread, CommentItem, CommentForm
│  │  ├─ bookmarks/              SavedList, CollectionNav, CollectionDialog
│  │  ├─ notifications/          NotificationBell, NotificationList, NotificationItem
│  │  ├─ dashboard/              StatTile, StoriesTable, PerformanceChart, ActivityFeed
│  │  ├─ newsletter/             NewsletterForm
│  │  └─ theme/                  ThemeProvider, ThemeToggle
│  ├─ services/
│  │  ├─ types.ts                service interfaces (§7)
│  │  ├─ errors.ts               AppError
│  │  ├─ index.ts                mode selection
│  │  ├─ demo/                   db.ts (storage engine), seed.ts, *.service.ts
│  │  └─ supabase/               client.ts, *.service.ts, mappers.ts
│  ├─ content/                   writers.ts, articles/*.ts, topics.ts
│  ├─ pages/                     HomePage, ExplorePage, TopicPage, ArticlePage, ProfilePage,
│  │                             LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage,
│  │                             WelcomePage, EditorPage, Dashboard{Overview,Stories,Analytics}Page,
│  │                             SavedPage, NotificationsPage, SettingsPage, NotFoundPage
│  ├─ hooks/                     useDebounce, useMediaQuery, useHotkey, useInView,
│  │                             useDocumentVisibility, useAppMode
│  ├─ lib/                       cn, env, readingTime, slugify, formatDate, sanitize,
│  │                             renderContent, queryKeys, safeRedirect
│  ├─ types/                     domain.ts, database.types.ts (generated in Phase 3)
│  └─ test/                      setup.ts, test-utils.tsx
├─ .env.example
├─ .gitignore
├─ index.html                    includes the no-flash theme script
├─ README.md
├─ eslint.config.js · .prettierrc · tsconfig*.json · vite.config.ts · vitest.config.ts
└─ package.json
```

**Responsibilities in one line each**
- `pages/`: decide *what* appears on a screen. No business logic, no fetching details.
- `features/`: decide *how* a piece of the product works: components plus their hooks.
- `components/ui/`: know nothing about articles or users. Reusable anywhere.
- `services/`: the only code that reads or writes data.
- `lib/`: pure functions, easy to unit-test.

**Naming:** components `PascalCase.tsx`; hooks `useThing.ts`; services `thing.service.ts`;
one component per file; named exports (better refactoring and search than default exports).
Path alias `@/` → `src/`.

---

## 5. Design system

### 5.1 Principles
1. **Typography carries the hierarchy.** Size, weight and serif/sans contrast come before colour or boxes.
2. **Rules, not cards.** 1 px hairlines divide content. Shadows are only for things that float.
3. **One accent, used sparingly.** Vermilion marks the active state, the progress bar, likes, and link hover. Never large fills.
4. **Variety with a system.** Five story presentations, chosen by context, so repeated identical grids never appear.
5. **Motion explains, never decorates.** If an animation doesn't clarify a change, it doesn't ship.

### 5.2 Colour tokens

Defined as CSS variables, switched by `[data-theme="dark"]` on `<html>`, and exposed to Tailwind
through `@theme` (e.g. `bg-paper`, `text-ink-muted`, `border-rule`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#F7F4EE` | `#12110D` | Page background |
| `paper-raised` | `#FFFDF9` | `#1B1A15` | Inputs, menus, modals |
| `paper-sunken` | `#EFEBE3` | `#0D0C0A` | Code blocks, table header, subtle zones |
| `ink` | `#17150F` | `#EDE8DC` | Primary text, primary button fill |
| `ink-muted` | `#5E584D` | `#A39C8C` | Metadata, captions, secondary text |
| `ink-faint` | `#8A8376` | `#6F695D` | Placeholders, disabled text (never body copy) |
| `rule` | `#E3DDD1` | `#2C2A23` | Hairlines, borders |
| `rule-strong` | `#CFC7B8` | `#3D3A31` | Input borders, emphasized dividers |
| `accent` | `#C2412D` | `#E2664F` | Vermilion: active, likes, progress, link hover |
| `accent-ink` | `#FFFFFF` | `#12110D` | Text on accent fills |
| `marker` | `#F3E3B5` | `#4A3F22` | Selection, search highlight |
| `success` | `#3F6B47` | `#7FB08A` | Success text/icons |
| `danger` | `#A4312A` | `#E07A70` | Errors, destructive actions |
| `focus` | = `accent` | = `accent` | 2 px focus ring, 2 px offset |

Contrast targets: body text ≥ 7:1, secondary text ≥ 4.5:1, UI borders ≥ 3:1 where they convey state.
Phase 2 includes a quick contrast check of every pair actually used.

### 5.3 Typography

| Family | Role | Weights |
|---|---|---|
| **Newsreader** (variable, opsz 6–72) | Headlines, article body, pull quotes, numerals | 400, 500, 600 + italics |
| **Instrument Sans** (variable) | Navigation, buttons, forms, metadata, dashboard | 400, 500, 600 |
| JetBrains Mono (utility) | Code blocks and `kbd` only | 400 |

| Token | Family | Size (mobile → desktop) | Line height | Notes |
|---|---|---|---|---|
| `display` | Serif 500 | `clamp(2.75rem, 6vw + 1rem, 5.5rem)` | 1.02 | Hero only, tracking −0.02em |
| `headline-xl` | Serif 500 | `clamp(2.25rem, 3vw + 1rem, 3.5rem)` | 1.08 | Article title, lead story |
| `headline-l` | Serif 500 | `clamp(1.75rem, 1.5vw + 1rem, 2.25rem)` | 1.15 | Page titles, H2 in articles |
| `headline-m` | Serif 600 | 1.375rem → 1.5rem | 1.25 | Story rows, H3 |
| `headline-s` | Serif 600 | 1.125rem | 1.3 | Briefs, tiles |
| `standfirst` | Serif 400 italic | 1.25rem → 1.4rem | 1.45 | Article subtitle |
| `body-article` | Serif 400 | 1.125rem → 1.1875rem | 1.7 | Max 68ch |
| `body` | Sans 400 | 0.9375rem → 1rem | 1.55 | UI copy |
| `small` | Sans 400 | 0.8125rem | 1.45 | Metadata |
| `eyebrow` | Sans 600 | 0.6875rem | 1.2 | Uppercase, tracking 0.14em, section mastheads |
| `numeral` | Serif 400 | 2.5rem → 3rem | 1 | Trending numbers, `font-variant-numeric: lining-nums` |

### 5.4 Space, layout, shape

- **Spacing:** Tailwind's 4 px scale. Preferred steps: 1, 2, 3, 4, 6, 8, 12, 16, 24 (4 px → 96 px).
- **Section rhythm:** `--section-gap` = 64 px mobile / 96 px desktop.
- **Containers:** `wide` 1240 px, `content` 1080 px, `measure` 68ch (reading column). Side gutter 20 px → 32 px.
- **Grid:** 12 columns from `lg`. The home page uses asymmetric splits (7/5, 8/4), not equal thirds.
- **Breakpoints:** `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280. Designs are checked at 360, 768, 1024 and 1440.
- **Radius:** `none` 0 (images in editorial layouts), `sm` 2 px (buttons, inputs), `md` 4 px (menus, modals), `full` (avatars, pills only).
- **Borders:** 1 px `rule` by default; 2 px `ink` for active tab underline and masthead rule.
- **Elevation:** one shadow, `shadow-pop`, for dropdowns, popovers, modals and toasts. Nothing else gets a shadow.
- **z-index:** header 30 · dropdown 40 · modal 50 · toast 60 · progress bar 70.

### 5.5 Motion

| Token | Value | Used for |
|---|---|---|
| `fast` | 120 ms | Hover colour, button press |
| `base` | 200 ms | Menus, route content enter (fade + 8 px rise) |
| `slow` | 320 ms | Modal, mobile menu sheet |
| `ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Default |
| spring | stiffness 400, damping 30 | Like "pop", reading progress smoothing |

`<MotionConfig reducedMotion="user">` wraps the app. With reduced motion, transitions become simple fades or are removed.

### 5.6 Interaction states (every interactive element)

| State | Treatment |
|---|---|
| Hover | Text links: an ink underline grows from the left. Buttons: one tone darker. Rows: title shifts to `accent`. |
| Focus-visible | 2 px `focus` ring, 2 px offset, `:focus-visible` only (not on mouse click) |
| Active | `translate-y-px` and a one-step darker fill |
| Disabled | 40% opacity, `cursor-not-allowed`, `aria-disabled` / `disabled` |
| Loading | Spinner replaces the icon, label stays (no width jump), `aria-busy` |
| Selected / pressed | Toggles use `aria-pressed`; like shows a filled `accent` heart |

### 5.7 Component inventory (`components/ui`)

| Component | Variants / props | Accessibility notes |
|---|---|---|
| `Button` | `primary` (ink fill), `secondary` (rule outline), `ghost`, `danger`, `link`; sizes `sm`/`md`/`lg`; `loading`, `leftIcon`, `asChild` | Native `<button>`; `asChild` renders a router `Link` with button styles |
| `IconButton` | `ghost`/`secondary`; sizes | `label` prop is **required** by TypeScript → becomes `aria-label` + tooltip |
| `Input`, `Textarea`, `Select` | `label`, `hint`, `error`, `leftIcon`; `PasswordInput` with show/hide | Label always rendered; `aria-invalid`, `aria-describedby` for hint/error |
| `Field` | Wraps label + control + message | Generates matching ids |
| `Checkbox`, `Switch` | | Radix-backed |
| `Badge` | `topic` (eyebrow text + hairline), `status` (draft/published), `count` | Status not conveyed by colour alone |
| `Avatar` | sizes `xs`–`xl`; image → monogram fallback | `alt` = person's name, or empty when the name is adjacent |
| `Modal` / `ConfirmDialog` | title, description, actions; destructive tone | Radix Dialog: focus trap, Esc, focus return |
| `Dropdown` | items, separators, destructive item | Radix DropdownMenu: arrow keys, typeahead |
| `Tabs` | underline style | Radix Tabs, or links when tabs map to routes |
| `Tooltip` | | Radix; supplementary only, never the sole label |
| `Popover` | | Notification panel, share menu |
| `Skeleton` | `line`, `block`, `circle` + composed `StoryRowSkeleton` etc. | `aria-hidden`; parent region gets `aria-busy` |
| `Spinner` | sizes | `role="status"` with visually-hidden text |
| `EmptyState` | eyebrow, title, body, action | Copy written per context (§5.10) |
| `SectionMasthead` | number, label, optional link | `<h2>` semantics, numbering is decorative |
| `ImageWithFallback` | `ratio`, `sizes`, `priority` | Lazy by default; typographic fallback cover; required `alt` |
| `Kbd` | | Shortcut hints |
| `VisuallyHidden`, `SkipLink` | | |
| `Toaster` | success / error / info | Sonner, `aria-live="polite"` |

### 5.8 Editorial patterns

**Story presentations** (`features/articles/cards`):

| Name | Look | Where |
|---|---|---|
| `LeadStory` | Large image (7 cols) + serif headline, standfirst, byline (5 cols) | Home hero feature, topic page top |
| `NumberedStory` | Oversized serif numeral, headline, byline, no image | Trending |
| `StoryRow` | Text left, 4:3 thumbnail right, hairline below | Latest feed, Explore results, profile |
| `StoryBrief` | Eyebrow + headline + author only | Related stories, sidebars, editor's picks |
| `StoryTile` | 3:2 image above, headline, excerpt | Topic grids only |

**Article prose (`prose.css`):** drop cap on the first paragraph (3 lines, serif, accent-free ink),
H2/H3 in serif, pull quotes as large italic serif with a 2 px left accent rule, figures with sans
captions in `ink-muted`, code blocks on `paper-sunken` in JetBrains Mono with syntax colours tuned
to the palette, `hr` rendered as a centred **⁂** asterism, and links underlined with an offset underline.

**Mastheads:** `No. 01 · Editor's pick` style labels set in `eyebrow` above a 2 px ink rule.

### 5.9 Iconography
Lucide at 1.5 px stroke, sizes 16/18/20. Icons always pair with a text label or an `aria-label`.
No emoji as icons.

### 5.10 Voice & microcopy
Calm, literate, slightly wry. Never cute.
- Empty saved list: *"Nothing saved yet. When a story deserves a second read, tap the bookmark and it'll wait here."*
- No search results: *"No stories match "{q}". Try a broader word, or browse a topic instead."*
- 404: *"This page went to press without us."*
- Errors say what happened and what to do next. They never blame the user.

### 5.11 Don'ts
No gradient backgrounds, glassmorphism or glow; no shadows on static cards; no radius above 4 px except avatars and pills;
no more than one accent element competing per viewport region; no centred body text; no stock "hero illustration".

---

## 6. Routing plan

### 6.1 Route tree

```
/                                    RootLayout  (SkipLink, SiteHeader, <main>, Footer, ScrollRestoration)
├─ index                             HomePage
├─ explore                           ExplorePage           ?q= &topic= &sort=
├─ topics/:slug                      TopicPage
├─ stories/:slug                     ArticlePage           drafts → author only, else 404
├─ writers/:username                 ProfilePage           ?tab=stories|drafts|followers|following
├─ (GuestOnly)                       redirects signed-in users to ?next or /
│  ├─ login                          LoginPage
│  ├─ signup                         SignupPage
│  └─ forgot-password                ForgotPasswordPage
├─ reset-password                    ResetPasswordPage     arrives from email link (Live) or in-app link (Demo)
├─ (RequireAuth)                     redirects to /login?next=<path>
│  ├─ welcome                        WelcomePage           profile setup
│  ├─ saved                          SavedPage             ?collection= &q=
│  ├─ notifications                  NotificationsPage     ?filter=all|likes|comments|follows
│  └─ settings                       SettingsPage          ?section=profile|account|appearance|demo
└─ *                                 NotFoundPage

/write                               EditorLayout (minimal chrome) + RequireAuth
├─ index                             EditorPage (new)
└─ :id                               EditorPage (edit; must own the article)

/dashboard                           DashboardLayout (sidebar ≥ lg, top tabs < lg) + RequireAuth
├─ index                             DashboardOverviewPage
├─ stories                           DashboardStoriesPage  ?status=all|published|drafts
└─ analytics                         DashboardAnalyticsPage ?range=7d|30d|90d
```

### 6.2 Guards and redirects
- `RequireAuth` waits for the initial session check (and shows a header-only skeleton) before deciding, so users never see a login flash on reload.
- Signed-in users who aren't onboarded yet are sent to `/welcome` from any guarded route.
- `next` redirect values go through `safeRedirect()`, which only allows same-site relative paths. That prevents open-redirect attacks.
- If a non-owner opens `/write/:id`, they see a "You can't edit this story" state, not a crash.

### 6.3 Data loading strategy
TanStack Query hooks inside components, not React Router loaders. For you, this means:
- One mental model for loading, error and caching everywhere, including mutations and infinite scroll.
- Hovering or focusing a story link **prefetches** its data (`queryClient.prefetchQuery`), so pages feel instant anyway.
- Query keys come from one factory (`lib/queryKeys.ts`), e.g. `qk.articles.list({ topic, sort, q })`, `qk.article(slug)`. Mutations invalidate by prefix, which keeps the cache predictable.

### 6.4 Code splitting
Every page uses the route `lazy` property, so each page is its own chunk. Heavy chunks (TipTap + lowlight,
Recharts) only load on `/write/*` and `/dashboard/*`. Fonts are subset to Latin and preloaded for the two key weights.

### 6.5 URL as state
Filters, sort, search, tabs and dashboard range all live in the query string. They're shareable, work with back/forward,
and survive refresh. Search typing is debounced (300 ms) and uses `replace` so history doesn't fill with keystrokes.

### 6.6 Document metadata
React 19 hoists `<title>` and `<meta>` rendered anywhere. Each page sets its title (`Story title · INK & SOUL`)
and description. Articles use their SEO title and description from the editor.

---

## 7. Service contracts

Signatures only; implementations come in their phases. Everything returns domain types, never raw DB rows.

```ts
type Cursor = string;
interface Page<T> { items: T[]; nextCursor: Cursor | null }
type ArticleSort = 'latest' | 'popular' | 'discussed';

interface AuthService {
  getSession(): Promise<Session | null>;
  onAuthChange(cb: (s: Session | null) => void): () => void;
  signUp(input: { email: string; password: string; displayName: string }): Promise<Session>;
  signIn(input: { email: string; password: string }): Promise<Session>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<{ demoResetLink?: string }>;
  updatePassword(newPassword: string): Promise<void>;
}

interface ProfileService {
  getByUsername(username: string): Promise<Profile | null>;
  getMe(): Promise<Profile>;
  update(patch: ProfileUpdate): Promise<Profile>;
  isUsernameAvailable(username: string): Promise<boolean>;
  listWriters(opts: { limit: number; sort: 'popular' | 'new' }): Promise<ProfileSummary[]>;
  getStats(userId: string): Promise<AuthorStats>;
}

interface ArticleService {
  list(q: { search?: string; topic?: string; sort: ArticleSort; authorId?: string;
            cursor?: Cursor; limit?: number }): Promise<Page<ArticleSummary>>;
  getBySlug(slug: string): Promise<Article | null>;
  getById(id: string): Promise<Article | null>;
  trending(limit: number): Promise<ArticleSummary[]>;
  featured(): Promise<ArticleSummary | null>;
  related(articleId: string, limit: number): Promise<ArticleSummary[]>;
  listMine(status: 'all' | 'draft' | 'published'): Promise<ArticleSummary[]>;
  saveDraft(input: ArticleDraftInput): Promise<Article>;   // create or update
  publish(id: string): Promise<Article>;
  unpublish(id: string): Promise<Article>;
  remove(id: string): Promise<void>;
  recordView(articleId: string): Promise<void>;
}

interface InteractionService {
  like(articleId: string): Promise<void>;
  unlike(articleId: string): Promise<void>;
  follow(userId: string): Promise<void>;
  unfollow(userId: string): Promise<void>;
  getViewerState(articleId: string): Promise<{ liked: boolean; bookmarked: boolean; followingAuthor: boolean }>;
  listFollowers(userId: string, cursor?: Cursor): Promise<Page<ProfileSummary>>;
  listFollowing(userId: string, cursor?: Cursor): Promise<Page<ProfileSummary>>;
}

interface BookmarkService {
  list(q: { collectionId?: string; search?: string }): Promise<SavedArticle[]>;
  add(articleId: string, collectionId?: string): Promise<void>;
  remove(articleId: string): Promise<void>;
  move(articleId: string, collectionId: string | null): Promise<void>;
  listCollections(): Promise<Collection[]>;
  createCollection(name: string): Promise<Collection>;
  renameCollection(id: string, name: string): Promise<Collection>;
  deleteCollection(id: string): Promise<void>;
}

interface CommentService {
  list(articleId: string): Promise<CommentThread[]>;        // top-level + replies
  create(input: { articleId: string; body: string; parentId?: string }): Promise<Comment>;
  update(id: string, body: string): Promise<Comment>;
  remove(id: string): Promise<void>;                         // soft delete
}

interface NotificationService {
  list(q: { filter: 'all' | 'like' | 'comment' | 'follow'; cursor?: Cursor }): Promise<Page<Notification>>;
  unreadCount(): Promise<number>;
  markRead(ids: string[] | 'all'): Promise<void>;
  subscribe(cb: (n: Notification) => void): () => void;      // Realtime in Live, storage events in Demo
}

interface AnalyticsService {
  overview(range: '7d' | '30d' | '90d'): Promise<DashboardOverview>;
  timeseries(range: '7d' | '30d' | '90d'): Promise<DailyStat[]>;
  topStories(range: '7d' | '30d' | '90d', limit: number): Promise<StoryPerformance[]>;
}

interface MediaService {
  upload(file: File, bucket: 'avatars' | 'covers' | 'inline'): Promise<{ url: string }>;
}

interface NewsletterService {
  subscribe(email: string): Promise<'subscribed' | 'already_subscribed'>;
}
```

**Errors:** services throw `AppError` with a `code`: `unauthorized | forbidden | not_found | validation | conflict | rate_limited | network | unknown`.
UI maps codes to friendly copy in one place (`lib/errorMessages.ts`).

**Optimistic updates:** like, bookmark and follow update the cache immediately, roll back on error, and show a toast.

---

## 8. Database schema (Live mode)

### 8.1 Tables

| Table | Columns (key ones) | Constraints / indexes |
|---|---|---|
| `profiles` | `id uuid` (FK auth.users), `username`, `display_name`, `bio`, `avatar_url`, `website`, `twitter`, `github`, `linkedin`, `onboarded bool`, `created_at` | `username` unique, lowercase, `^[a-z0-9_]{3,24}$` |
| `categories` | `id`, `slug`, `name`, `description`, `sort_order` | `slug` unique |
| `articles` | `id uuid`, `author_id`, `category_id`, `slug`, `title`, `subtitle`, `content jsonb`, `excerpt`, `cover_url`, `cover_alt`, `status`, `seo_title`, `seo_description`, `word_count`, `reading_minutes`, `likes_count`, `comments_count`, `views_count`, `published_at`, `created_at`, `updated_at`, `search tsvector` (generated) | `slug` unique; `status in ('draft','published')`; indexes on `(status, published_at desc)`, `(author_id)`, GIN on `search` |
| `tags` | `id`, `name`, `slug` | `slug` unique |
| `article_tags` | `article_id`, `tag_id` | PK both; max 5 tags per article (checked in app + trigger) |
| `likes` | `user_id`, `article_id`, `created_at` | PK both |
| `bookmark_collections` | `id`, `user_id`, `name`, `created_at` | unique `(user_id, name)` |
| `bookmarks` | `user_id`, `article_id`, `collection_id` nullable, `created_at` | PK `(user_id, article_id)` |
| `follows` | `follower_id`, `following_id`, `created_at` | PK both; check not self |
| `comments` | `id`, `article_id`, `author_id`, `parent_id` nullable, `body`, `deleted bool`, `created_at`, `edited_at` | Replies one level deep (trigger enforces); index `(article_id, created_at)` |
| `notifications` | `id`, `recipient_id`, `actor_id`, `type`, `article_id`, `comment_id`, `read_at`, `created_at` | `type in ('like','comment','reply','follow')`; index `(recipient_id, created_at desc)` |
| `article_views` | `article_id`, `viewer_key`, `viewed_on date` | unique all three (one view per reader per day) |
| `newsletter_subscribers` | `email`, `created_at` | `email` unique |

### 8.2 Row Level Security matrix

| Table | Select | Insert | Update | Delete |
|---|---|---|---|---|
| profiles | everyone | via signup trigger | own row | — |
| articles | `published` OR own | own (`author_id = auth.uid()`) | own | own |
| article_tags | if article visible | article owner | — | article owner |
| likes | everyone | own | — | own |
| bookmarks, collections | own only | own | own | own |
| follows | everyone | own (`follower_id`) | — | own |
| comments | on visible articles | authenticated, as self | own | own (soft) |
| notifications | own only | triggers only (security definer) | own (`read_at`) | own |
| article_views | article owner (aggregates via RPC) | `record_view` RPC only | — | — |
| newsletter_subscribers | nobody | anyone (rate-limited by RPC) | — | — |

### 8.3 Triggers & functions
- `handle_new_user`: creates `profiles` row from signup metadata.
- `sync_like_count`, `sync_comment_count`: maintain counters.
- `notify_on_like / comment / follow`: insert notifications, skipping self-actions.
- `set_updated_at` on articles and comments.
- `search_articles(q, topic, sort, cursor, limit)`: full-text search plus author-name match.
- `record_view(article_id, viewer_key)`: deduplicated per day.
- `author_daily_stats(range)`: dashboard time series.

### 8.4 Storage buckets
`avatars` and `covers` (public read). Writes are restricted to the path `<user_id>/*`. Images are resized client-side to a max width of 2000 px before upload.

---

## 9. Seed content plan
- **8 fictional writers** with distinct beats: design engineer, seed-stage founder, career coach, culture critic,
  productivity researcher, staff backend engineer, type designer, startup operator. Each has a bio, links and an avatar (with monogram fallback).
- **24 articles**: 4 per category (Technology, Design, Startups, Career, Productivity, Culture), 3–14 minute reads.
  They include headings, pull quotes, lists, inline figures and code blocks (Technology). Each has a credible headline, standfirst and excerpt.
- **Activity**: seeded likes, comments with replies, follows and 90 days of view history, so the dashboard and trending sort have meaning.
- Unsplash images, chosen per story with written alt text. `npm run check:images` must pass before each phase is signed off.

---

## 10. Quality bar: Definition of Done (per feature)

- [ ] Loading (skeleton), empty, error (with retry) and success states all exist
- [ ] Works by keyboard alone; focus is visible and logical; dialogs return focus
- [ ] Correct at 360 px and 1440 px, in light and dark
- [ ] No console errors or warnings; `npm run typecheck` and `npm run lint` are clean
- [ ] Forms validate with Zod and show inline errors linked via `aria-describedby`
- [ ] Works in Demo mode; the Live implementation exists, or is explicitly listed as pending in the README table
- [ ] Every button does something; every link resolves to a real route

**Performance budget:** home route initial JS ≤ 170 KB gzip · LCP < 2.5 s · CLS < 0.1 · Lighthouse ≥ 90 in all categories (Phase 7).

---

## 11. Roadmap

### Phase 2: Foundation, design system, navigation, landing page
1. Scaffold Vite React-TS in place; `git init`; `.gitignore` (with env files); ESLint, Prettier, path alias, scripts.
2. Install core dependencies; fonts; `globals.css` with all tokens (§5); no-flash theme script.
3. `components/ui` primitives (§5.7) and layout components (header, mobile menu, footer, demo badge, skip link).
4. Router with all routes registered (placeholder pages that say "Coming in Phase N", so no dead links), 404, error boundary.
5. Services layer: interfaces, `AppError`, demo storage engine, seed content, `ArticleService` + `ProfileService` + `NewsletterService` (demo).
6. Landing page: hero, lead story, trending, latest feed, topics, writers, newsletter, footer.
7. `check:images` script.
**Test:** `npm run dev`; resize 360 → 1440; toggle theme; tab through the page; subscribe to the newsletter.

### Phase 3: Supabase project, auth, profiles
1. **Guided walkthrough:** create a free Supabase account and project, find the URL and publishable key, create `.env.local`, verify it is git-ignored.
2. Migrations 0001 (profiles, trigger, RLS) and storage buckets, run in the SQL editor (CLI optional).
3. Auth service (demo + live), `AuthProvider`, guards, login / signup / forgot / reset, `/welcome` onboarding.
4. Profile page (tabs), edit profile, avatar upload, username availability check.
**Test:** sign up in both modes, reload, sign out, reset password, edit profile, confirm RLS blocks editing another profile.

### Phase 4: Discovery & reading
1. Migrations 0002 (categories, articles, tags, search function) + seed SQL.
2. Explore (search, topic filter, sort, infinite scroll, URL state), topic pages.
3. Article page: header, prose rendering (sanitized), reading progress, share, related stories, view recording.
4. Skeletons and empty states throughout.

### Phase 5: Editor & publishing
1. TipTap editor, toolbar, bubble menu, inline images, code blocks.
2. Cover upload, category, tags, SEO panel, word count / reading time.
3. Autosave + status indicator, unsaved-changes guard, preview, focus mode, shortcut sheet.
4. Publish / unpublish / edit flow; slug generation with collision handling.

### Phase 6: Interactions, dashboard, notifications
1. Migrations 0003 (likes, bookmarks, collections, follows, comments, notifications, views, triggers).
2. Like, bookmark, follow (optimistic); comments with replies, edit and delete.
3. Saved page with collections and search.
4. Notifications (bell, page, Realtime / storage-event updates).
5. Dashboard overview, stories table, analytics charts, activity feed.

### Phase 7: Hardening & launch
1. Vitest unit tests (lib, schemas, demo services) + Playwright smoke tests (sign up → write → publish → like → comment).
2. Accessibility audit, contrast check, Lighthouse, bundle analysis, image audit.
3. Responsive polish pass at all four widths.
4. README: features, Demo vs Live table, architecture summary, setup, screenshots, deployment.
5. Deploy to Vercel with env vars set in the Vercel dashboard (never in the repo).

---

## 12. Scripts (from Phase 2)

| Script | Does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm run lint` / `npm run format` | ESLint / Prettier |
| `npm run test` | Vitest |
| `npm run check:images` | Verify all seed image URLs load |
