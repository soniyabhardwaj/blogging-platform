import { expect, test } from './fixtures';

/** Every public route renders its heading without console errors. */
const ROUTES: Array<[path: string, heading: RegExp]> = [
  ['/', /Writing worth slowing down for/],
  ['/explore', /Find something worth reading/],
  ['/topics', /Every story has a desk/],
  ['/topics/design', /^Design$/],
  ['/tags/typography', /typography/],
  ['/stories/in-praise-of-the-slow-internet', /In Praise of the Slow Internet/],
  ['/writers/inescarvalho', /Inès Carvalho/],
  ['/writers/lenamarsh', /Lena Marsh/],
  ['/about', /A slower, better-made place/],
  ['/contact', /Write to the editors/],
  ['/login', /Sign in to keep reading/],
  ['/signup', /Write something worth reading/],
  ['/forgot-password', /Forgot your password/],
];

for (const [path, heading] of ROUTES) {
  test(`renders ${path}`, async ({ page, consoleErrors }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
}

test('unknown routes show the 404 page', async ({ page, consoleErrors }) => {
  await page.goto('/this/does/not/exist');
  await expect(page.getByRole('heading', { name: 'This page went to press without us.' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the front page' }).click();
  await expect(page).toHaveURL('/');
  expect(consoleErrors).toEqual([]);
});

test('unknown story and writer show friendly not-found states', async ({ page, consoleErrors }) => {
  await page.goto('/stories/not-a-real-story');
  await expect(page.getByRole('heading', { name: 'This story isn’t available' })).toBeVisible();
  await page.goto('/writers/nobody-here');
  await expect(page.getByRole('heading', { name: /There’s no one called @nobody-here/ })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('home page sections load real content', async ({ page, consoleErrors }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Editor’s pick' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'In Praise of the Slow Internet' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Trending this week/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Latest stories/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /A publication made by the people who write for it/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Most discussed' })).toBeVisible();
  // Every image on the page must actually load (no broken images).
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForLoadState('networkidle');
  const broken = await page.$$eval('img', (imgs) =>
    imgs.filter((i) => i.complete && i.naturalWidth === 0 && !!i.getAttribute('src')).map((i) => i.src),
  );
  expect(broken).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('theme toggle switches and persists across reloads', async ({ page, consoleErrors }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(consoleErrors).toEqual([]);
});

test('footer and header links all resolve to real pages', async ({ page, consoleErrors }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const hrefs = await page.$$eval('header a[href^="/"], footer a[href^="/"]', (as) => [
    ...new Set(as.map((a) => a.getAttribute('href') ?? '')),
  ]);
  expect(hrefs.length).toBeGreaterThan(15);
  for (const href of hrefs) {
    await page.goto(href);
    await expect(page.locator('h1').first(), `h1 on ${href}`).toBeVisible();
    await expect(page.getByText('This page went to press without us.'), `404 on ${href}`).toHaveCount(0);
  }
  expect(consoleErrors).toEqual([]);
});

test('if the server is unreachable, the site says so and recovers on retry', async ({ page }) => {
  // Simulate the API being down for the session check.
  await page.route('**/api/session', (route) => route.fulfill({ status: 503, body: '' }));
  await page.goto('/');
  await expect(page.getByText('We can’t reach the INK & SOUL server right now')).toBeVisible({ timeout: 15_000 });
  // The page itself still renders instead of hanging on a spinner.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Server comes back: "Try again" recovers without a reload.
  await page.unroute('**/api/session');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('We can’t reach the INK & SOUL server right now')).toBeHidden();
});
