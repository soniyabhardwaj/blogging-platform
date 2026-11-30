import { expect, latestEmailTo, PASSWORD, signUp, test, uniqueEmail } from './fixtures';

test('signup validates input, creates an account and lands on profile setup', async ({ page, consoleErrors }) => {
  await page.goto('/signup');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter your name (at least 2 characters).')).toBeVisible();
  await expect(page.getByText('Enter your email address.')).toBeVisible();

  await page.getByLabel('Full name').fill('Ada Lovelace');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter a valid email, like name@example.com.')).toBeVisible();
  await expect(page.getByText('Use at least 8 characters.')).toBeVisible();

  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');

  await page.getByLabel('Email').fill(uniqueEmail());
  await page.getByLabel('Password', { exact: true }).fill('analytical1');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL('/settings?welcome=1');
  await expect(page.getByRole('heading', { name: 'Set up your profile.' })).toBeVisible();

  await page.getByLabel('Username').fill(`ada_${Date.now().toString().slice(-6)}`);
  await page.getByLabel('Headline').fill('Mathematician and first programmer');
  await page.getByLabel('Bio').fill('Notes on engines, numbers and poetical science.');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page).toHaveURL(/\/writers\/ada_\d+/);
  await expect(page.getByText('Mathematician and first programmer')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('signing up with an existing email shows a field error', async ({ page, consoleErrors }) => {
  const { email } = await signUp(page);
  await page.request.post('/api/auth/logout', { data: {} });
  await page.goto('/signup');
  await page.getByLabel('Full name').fill('Someone Else');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('An account with this email already exists. Try signing in instead.')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('login rejects wrong credentials and accepts correct ones', async ({ page, consoleErrors }) => {
  const { email } = await signUp(page);
  await page.request.post('/api/auth/logout', { data: {} });
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('wrong-password1');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'That email and password don’t match an account.' })).toBeVisible();

  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('button', { name: 'Open account menu' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('protected pages redirect to login and back again', async ({ page, consoleErrors }) => {
  const { email } = await signUp(page);
  await page.request.post('/api/auth/logout', { data: {} });
  await page.goto('/saved');
  await expect(page).toHaveURL('/login?next=%2Fsaved');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL('/saved');
  await expect(page.getByRole('heading', { name: 'Saved for later' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('open redirects are blocked', async ({ page, consoleErrors }) => {
  const { email } = await signUp(page);
  await page.request.post('/api/auth/logout', { data: {} });
  await page.goto('/login?next=//evil.example.com');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL('/');
  expect(consoleErrors).toEqual([]);
});

test('session persists across reloads and sign out works', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Open account menu' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Open account menu' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  // The session is gone on the server too, not just hidden in the UI.
  const res = await page.request.get('/api/session');
  expect((await res.json()).session).toBeNull();
  expect(consoleErrors).toEqual([]);
});

test('password reset by email link', async ({ page, consoleErrors }) => {
  const { email } = await signUp(page);
  await page.request.post('/api/auth/logout', { data: {} });
  await page.goto('/forgot-password');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your inbox.' })).toBeVisible();

  const body = await latestEmailTo(page, email);
  const link = body?.match(/https?:\/\/\S+\/reset-password\?token=\S+/)?.[0];
  expect(link, 'reset email contains a link').toBeTruthy();
  const url = new URL(link!);
  await page.goto(url.pathname + url.search);

  await page.getByLabel('New password', { exact: true }).fill('fresh-password9');
  await page.getByLabel('Confirm new password').fill('different-pass9');
  await page.getByRole('button', { name: 'Update password' }).click();
  await expect(page.getByText('Passwords don’t match.')).toBeVisible();
  await page.getByLabel('Confirm new password').fill('fresh-password9');
  await page.getByRole('button', { name: 'Update password' }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('fresh-password9');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL('/');
  expect(consoleErrors).toEqual([]);
});

test('the API enforces authorization, not just the UI', async ({ page }) => {
  // Signed out: writes are refused.
  const anon = await page.request.put('/api/articles/a-slow-internet/like', { data: {} });
  expect(anon.status()).toBe(401);
  // Signed in: you still can't edit someone else's story.
  await signUp(page);
  const hijack = await page.request.put('/api/articles/a-slow-internet', {
    data: { title: 'Hijacked', subtitle: '', content: '', coverUrl: null, coverAlt: '', topic: 'culture', tags: [], seoTitle: '', seoDescription: '' },
  });
  expect(hijack.status()).toBe(403);
  // Cross-site requests are rejected.
  const csrf = await page.request.put('/api/articles/a-slow-internet/like', { data: {}, headers: { Origin: 'https://evil.example' } });
  expect(csrf.status()).toBe(403);
});
