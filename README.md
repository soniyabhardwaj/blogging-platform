# INK & SOUL

**An independent publication for considered writing.** Readers discover essays on technology, design, startups, careers, productivity and culture; writers draft in a distraction-free editor and publish when they're ready.

A full-stack TypeScript app: a React 19 single-page frontend and a small Node.js server with a SQLite database, real authentication and server-side authorization.

![INK & SOUL home page](docs/screenshots/home-light.png)

---

## Features

| Area | What works |
|---|---|
| **Reading** | Editorial home page (lead story, trending, latest, most discussed, writing community, topics, newsletter). Article pages with a reading progress bar, drop cap, pull quotes, syntax-highlighted code and related stories |
| **Discovery** | Weighted keyword search across title, writer, tags and body text; topic filter; sort by latest, popular or most discussed; infinite scroll with a "Load more" fallback; filters stored in the URL |
| **Accounts** | Sign up, log in, log out, password reset by emailed link, profile setup, editable profile with photo upload and a live username availability check |
| **Writing** | TipTap rich-text editor: headings, lists, quotes, code, links, images, section breaks. Cover image (upload, link or curated library), topic, up to 5 tags, SEO title and description with a search preview, word count and reading time |
| **Publishing** | Drafts autosave 1.5 s after you pause; unsaved-changes guard; preview and focus modes; publish, update, unpublish and delete; drafts are private to their writer |
| **Community** | Likes, bookmarks, following writers (with follower and following lists), threaded responses with reply, edit and delete, sharing |
| **Notifications** | A bell with an unread count; a notifications page for likes, responses, replies and new followers, with filters |
| **Writer tools** | Dashboard with a section sidebar, stats, a reads-and-likes chart (7/30/90 days), story management and recent activity; saved-stories library with search, topic filter and sort |
| **Quality** | Light, dark and system reading themes (no flash on load); skeleton, empty and error states; toasts; custom 404; error boundaries; a "can't reach the server" banner with retry |

## Screenshots

| Article | Home, dark theme |
|---|---|
| ![Article page](docs/screenshots/article.png) | ![Home page in dark theme](docs/screenshots/home-dark.png) |

| Explore | Writer profile | Mobile, dark |
|---|---|---|
| ![Explore](docs/screenshots/explore.png) | ![Profile](docs/screenshots/profile.png) | ![Mobile article in dark theme](docs/screenshots/article-mobile-dark.png) |

![Footer](docs/screenshots/footer.png)

## Run it locally

Requires **Node.js 22.22 or newer** (it uses Node's built-in `node:sqlite`).

```bash
cd ink-and-soul
npm install
npm run dev
```

Open **http://localhost:5173**. `npm run dev` starts two things together: the API server on port 8787 and the Vite dev server on 5173, which forwards `/api` requests to the API. Press `Ctrl+C` to stop both.

On first start the database is created at `.data/ink-and-soul.db` and seeded with nine fictional founding writers and eighteen stories. Create your own account with **Start writing**. To start with an empty publication instead, delete `.data/` and run with `SEED=false`.

**Password-reset emails** aren't sent anywhere, because no email provider is connected. Locally, the reset link is printed in the terminal running `npm run dev`. To send real email, connect a provider in `server/mail.ts`.

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | API server and frontend with hot reload |
| `npm run build` | Typecheck and build the frontend into `dist/` |
| `npm start` | Production server: serves `dist/` and the API from one process (port 8787) |
| `npm run typecheck` | TypeScript (frontend, server and tests), strict mode |
| `npm run lint` | ESLint, including React Hooks and React Compiler rules |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | 46 end-to-end tests (Playwright, desktop, tablet and phone) against the production server with a throwaway database |
| `npm run test:e2e:dev` | The same tests against `npm run dev` |

The first time, run `npx playwright install chromium` before the end-to-end tests.

### Troubleshooting

| Symptom | Fix |
|---|---|
| "localhost refused to connect" | The dev server isn't running. Run `npm run dev` and keep that terminal open. |
| Red banner: "We can't reach the INK & SOUL server" | The frontend is running but the API isn't. Use `npm run dev` (not `npx vite` on its own). |
| Blank page | Don't open `index.html` directly or with a "Live Server" extension; use the URL `npm run dev` prints. |
| "Port … is already in use" | Another copy is already running. Use it, or press `Ctrl+C` in its terminal first. |
| Vitest fails with "failed to find the current suite" (Windows) | Run tests from a terminal opened at `D:\…` with an uppercase drive letter. |

## Architecture

```
src/                       React app
├─ pages/                  one file per route (composition only)
├─ features/               articles · auth · comments · editor · explore · interactions · profile · theme …
├─ components/ui/          design-system primitives (Button, Field, Modal, Menu, CoverImage…)
├─ services/types.ts       typed contracts the UI depends on
├─ services/api/           their implementation: fetch calls to the server
├─ lib/validation.ts       Zod schemas, shared by forms *and* the server
└─ content/                the founding writers and stories (seed data)
server/                    Node.js API (no framework)
├─ app.ts                  routing, static files, security headers
├─ auth.ts                 passwords, sessions, CSRF and rate limiting
├─ db.ts                   SQLite schema (node:sqlite)
├─ repo.ts                 rows → domain objects; counts from real rows
└─ routes/                 auth · articles · social (profiles, follows, likes, bookmarks, comments) · misc (uploads, newsletter, contact)
e2e/                       Playwright tests
```

Components never call `fetch` directly. They use hooks (TanStack Query), which call `services`, which call the API. The server returns exactly the shapes defined in `src/types/domain.ts`, so both sides share one set of types.

## Security

- **Passwords** are hashed with scrypt and a per-user salt, and compared in constant time. Login errors are identical (in wording and timing) whether or not the email exists.
- **Sessions** are random 256-bit tokens in `HttpOnly`, `SameSite=Lax` cookies (`Secure` over HTTPS). The database stores only their SHA-256 hash. Resetting a password signs the account out everywhere.
- **Authorization happens on the server:** only a story's writer can edit, publish or delete it; only a response's author can change it; drafts are visible to their writer only. The end-to-end tests call the API directly to prove the UI isn't the only guard.
- **CSRF:** state-changing requests must come from the same origin; JSON-only bodies plus SameSite cookies.
- **XSS:** story HTML is sanitized with DOMPurify against a strict allow-list when it's saved (on the server) *and* when it's rendered. A Content-Security-Policy allows scripts from our own origin only, with the inline theme script permitted by its SHA-256 hash.
- **Uploads:** signed-in users only, 8 MB maximum, real images detected by their file signature (not by the claimed type), saved under random names.
- **Brute force:** per-IP rate limiting on login, signup and password reset.
- **Redirects:** `?next=` only accepts same-site paths.

## Design system

- **Palette:** peach `#FFC2A2` (primary) on warm porcelain `#FFF9F5`, set in espresso ink `#201814`. Peach carries espresso text on fills; burnt-peach `#9E3412` is used for links and small accent text to meet WCAG AA contrast on porcelain.
- **Type:** Newsreader (an editorial serif with optical sizing) for headlines, standfirsts and pull quotes; Instrument Sans for interface and body text.
- **Tokens:** CSS variables switch per theme; everything else uses Tailwind utilities built from them (`bg-paper`, `text-ink-muted`, `text-accent-text`…).
- **Layout:** hairline rules instead of shadowed cards, numbered section mastheads, five story layouts chosen by context, and asymmetric grids.

More detail is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Deployment

INK & SOUL is one Node process with a SQLite file, so it needs a host that runs a long-lived server and has a **persistent disk**, for example Render, Railway or Fly.io. Serverless hosts like Vercel and Netlify don't fit, because their filesystem is wiped between requests.

1. Build command: `npm ci && npm run build`. Start command: `npm start`.
2. Set `HOST=0.0.0.0`, `PORT` (if your host requires a specific port), `DATABASE_PATH=/data/ink-and-soul.db` and `UPLOADS_DIR=/data/uploads`, where `/data` is the persistent disk.
3. Serve over HTTPS (all of these hosts do by default); session cookies are then marked `Secure` automatically.

## Known limitations & roadmap

- No email provider is connected yet, so password-reset links appear in the server log and the Sunday Letter list is collected but not mailed.
- Search scans published stories in memory; for thousands of stories, switch to SQLite FTS5 (built into `node:sqlite`).
- Next: bookmark collections.

## Credits

The founding writers and their stories are fictional and were written for this project. Photography is from [Unsplash](https://unsplash.com), used under the Unsplash License.
