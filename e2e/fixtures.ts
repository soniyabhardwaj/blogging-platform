import { expect, test as base, type Page } from '@playwright/test';

/**
 * Every test fails if the page logs a console error or warning, or throws an
 * uncaught exception: "no console errors" is enforced, not hoped for.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      // Chrome logs every 4xx API response (e.g. a wrong password → 401) as
      // "Failed to load resource". Those are expected answers the UI handles;
      // server errors (5xx) and anything else still fail the test.
      const expectedApiAnswer =
        /Failed to load resource: the server responded with a status of 4\d\d/.test(msg.text()) && msg.location().url.includes('/api/');
      if (expectedApiAnswer) return;
      // Warnings count too: React and React Router report real problems as warnings in dev.
      if (msg.type() === 'error' || msg.type() === 'warning') errors.push(`[${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => errors.push(`Uncaught: ${err.message}`));
    await provide(errors);
    expect(errors, `Console errors:\n${errors.join('\n')}`).toEqual([]);
  },
});

export { expect };

export const PASSWORD = 'quiet-pages-42';

export function uniqueEmail() {
  return `reader.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
}

/**
 * Create a brand-new account through the real API (sharing the browser's
 * cookies), so each test starts signed in as its own user.
 */
export async function signUp(page: Page, name = 'Rowan Hale') {
  const email = uniqueEmail();
  const res = await page.request.post('/api/auth/signup', { data: { name, email, password: PASSWORD } });
  expect(res.ok(), await res.text()).toBeTruthy();
  const { session } = (await res.json()) as { session: { userId: string } };
  return { email, userId: session.userId };
}

/** Read the latest email the server "sent" (test-only outbox). */
export async function latestEmailTo(page: Page, email: string) {
  const res = await page.request.get('/api/dev/outbox');
  const { items } = (await res.json()) as { items: Array<{ to_email: string; body: string }> };
  return items.find((m) => m.to_email === email)?.body ?? null;
}
