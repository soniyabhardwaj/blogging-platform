import { expect, signUp, test } from './fixtures';

test('notifications: likes, responses and follows from other people appear, then mark as read', async ({ browser, consoleErrors, page }) => {
  // Writer publishes a story through the real API.
  await signUp(page, 'Wren Calder');
  const created = await page.request.post('/api/articles', {
    data: {
      title: 'Notes From a Quiet Desk',
      subtitle: '',
      content: `<p>${'A short paragraph about working quietly and well. '.repeat(8)}</p>`,
      coverUrl: null,
      coverAlt: '',
      topic: 'productivity',
      tags: [],
      seoTitle: '',
      seoDescription: '',
    },
  });
  const { article } = await created.json();
  expect((await page.request.post(`/api/articles/${article.id}/publish`, { data: {} })).ok()).toBeTruthy();
  const { session } = await (await page.request.get('/api/session')).json();

  // A reader (separate browser context) likes, responds and follows.
  const readerContext = await browser.newContext();
  const reader = await readerContext.newPage();
  await signUp(reader, 'Otis Bramble');
  await reader.request.put(`/api/articles/${article.id}/like`, { data: {} });
  await reader.request.post(`/api/articles/${article.id}/comments`, { data: { body: 'This was a calm, useful read.' } });
  await reader.request.put(`/api/profiles/${session.userId}/follow`, { data: {} });
  await readerContext.close();

  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Notifications, 3 unread' })).toBeVisible();
  await page.getByRole('link', { name: 'Notifications, 3 unread' }).click();
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible();
  await expect(page.getByText(/Otis Bramble\s+liked/)).toBeVisible();
  await expect(page.getByText(/Otis Bramble\s+responded to/)).toBeVisible();
  await expect(page.getByText(/Otis Bramble\s+started following you/)).toBeVisible();
  // Filter
  await page.getByRole('tab', { name: 'Follows' }).click();
  await expect(page.getByText(/liked/)).toHaveCount(0);
  // Visiting the page marks them as read.
  await expect(page.getByRole('link', { name: 'Notifications', exact: true })).toBeVisible();

  // Dashboard shows the same activity, the chart and the section sidebar.
  await page.goto('/dashboard');
  await expect(page.getByRole('navigation', { name: 'Dashboard sections' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reads & likes' })).toBeVisible();
  await expect(page.locator('.recharts-surface').first()).toBeVisible();
  await page.getByRole('radio', { name: '7 days' }).click();
  await expect(page.getByRole('heading', { name: 'Recent activity' })).toBeVisible();
  await expect(page.locator('#activity').getByText(/Otis Bramble/).first()).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('profiles list followers and following', async ({ page, consoleErrors }) => {
  await page.goto('/writers/ananyamehta');
  await page.getByRole('tab', { name: /Followers/ }).click();
  await expect(page).toHaveURL(/tab=followers/);
  await expect(page.getByRole('link', { name: 'Diya Sharma' })).toBeVisible();
  await page.getByRole('tab', { name: /Following/ }).click();
  await expect(page.getByRole('link', { name: 'Ishita Banerjee' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});
