import { expect, signUp, test } from './fixtures';

const STORY = '/stories/the-first-ten-customers-will-not-find-you';

test('guests are prompted to sign in when liking', async ({ page, consoleErrors }) => {
  await page.goto(STORY);
  await page.getByRole('button', { name: /^Like story/ }).first().click();
  await expect(page.getByText('Sign in to like stories.')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('like, bookmark and follow persist across reloads', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto(STORY);

  const likeButton = page.getByRole('button', { name: /^Like story, \d+ likes/ }).first();
  const before = Number((await likeButton.getAttribute('aria-label'))?.match(/(\d+) likes/)?.[1]);
  await likeButton.click();
  await expect(page.getByRole('button', { name: `Unlike story, ${before + 1} likes` }).first()).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Save for later' }).first().click();
  await expect(page.getByText('Saved to your reading list.')).toBeVisible();

  await page.getByRole('button', { name: /^Follow\s+Priya Raman/ }).first().click();
  await expect(page.getByText('You’re now following Priya Raman.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: `Unlike story, ${before + 1} likes` }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove from saved' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Following\s+Priya Raman/ }).first()).toBeVisible();

  await page.goto('/saved');
  await expect(page.getByRole('heading', { name: 'The First Ten Customers Will Not Find You' })).toBeVisible();
  await page.getByLabel('Search saved').fill('customers');
  await expect(page.getByRole('main').getByRole('button', { name: /^Remove “/ })).toHaveCount(1);
  await page.getByRole('button', { name: /Remove “The First Ten Customers/ }).click();
  await expect(page.getByRole('heading', { name: /No saved stories match/ })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('comments: post, reply, edit and delete', async ({ page, consoleErrors }) => {
  await signUp(page, 'Mara Quill');
  await page.goto(`${STORY}#comments`);
  const responses = page.getByRole('region', { name: /Responses/ });

  await responses.getByLabel('Write a response').fill('a');
  await responses.getByRole('button', { name: 'Respond' }).click();
  await expect(responses.getByText('Write a little more before posting.')).toBeVisible();

  await responses.getByLabel('Write a response').fill('Doing things that don’t scale is underrated advice. Thank you for writing this.');
  await responses.getByRole('button', { name: 'Respond' }).click();
  const mine = responses.getByRole('article', { name: 'Response from Mara Quill' }).last();
  await expect(mine).toContainText('Doing things that don’t scale');

  const julian = responses.getByRole('article', { name: 'Response from Julian Reyes' });
  await julian.getByRole('button', { name: 'Reply' }).click();
  const replyBox = responses.getByLabel('Write a reply');
  await replyBox.fill('Completely agree with this.');
  await replyBox.locator('xpath=ancestor::form').getByRole('button', { name: 'Reply' }).click();
  await expect(responses.getByText('Completely agree with this.')).toBeVisible();

  await mine.getByRole('button', { name: 'Response options' }).click();
  await page.getByRole('menuitem', { name: 'Edit response' }).click();
  await mine.getByLabel('Edit your response').fill('Edited: doing unscalable things first is underrated.');
  await mine.getByRole('button', { name: 'Save changes' }).click();
  await expect(mine).toContainText('Edited: doing unscalable things first');
  await expect(mine).toContainText('edited');

  await mine.getByRole('button', { name: 'Response options' }).click();
  await page.getByRole('menuitem', { name: 'Delete response' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(responses.getByText('Edited: doing unscalable things first')).toHaveCount(0);
  expect(consoleErrors).toEqual([]);
});

test('newsletter and contact forms validate and save', async ({ page, consoleErrors }) => {
  await page.goto('/');
  const email = page.getByLabel('Email address');
  await email.fill('nope');
  await page.getByRole('button', { name: 'Subscribe' }).click();
  await expect(page.getByText('Enter a valid email, like name@example.com.')).toBeVisible();
  await email.fill(`reader.${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Subscribe' }).click();
  await expect(page.getByText('You’re on the list.')).toBeVisible();

  await page.goto('/contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByText('Tell us a little more (at least 20 characters).')).toBeVisible();
  await page.getByLabel('Your name').fill('Sam Reader');
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('What’s it about?').selectOption('writing');
  await page.getByLabel('Message').fill('I would love to publish a series about local libraries here.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you, Sam.' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('profile photo upload stores a real image on the server', async ({ page, consoleErrors }) => {
  await signUp(page, 'Iris Penn');
  await page.goto('/settings');
  // A tiny valid PNG (1×1 pixel).
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.locator('#avatar-upload').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();
  const src = await page.locator('main img[alt="Iris Penn"]').first().getAttribute('src');
  expect(src).toMatch(/^\/uploads\/[A-Za-z0-9_-]+\.jpg$/);
  const image = await page.request.get(src!);
  expect(image.headers()['content-type']).toBe('image/jpeg');

  // Non-images are rejected by the server, whatever they claim to be.
  const fake = await page.request.post('/api/uploads', { data: Buffer.from('<script>alert(1)</script>'), headers: { 'Content-Type': 'image/png' } });
  expect(fake.status()).toBe(422);
  expect(consoleErrors).toEqual([]);
});
