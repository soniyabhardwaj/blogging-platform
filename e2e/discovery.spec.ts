import { expect, test } from './fixtures';

test('search finds stories by keyword, writer and tag, and syncs to the URL', async ({ page, consoleErrors }) => {
  await page.goto('/explore');
  const search = page.getByRole('searchbox', { name: 'Search stories' });

  await search.fill('typeface');
  await expect(page).toHaveURL(/q=typeface/);
  await expect(page.getByRole('heading', { name: 'Notes on Choosing a Typeface for the Screen' })).toBeVisible();

  // Author name
  await search.fill('Priya');
  await expect(page.getByRole('heading', { name: 'The First Ten Customers Will Not Find You' })).toBeVisible();
  await expect(page.getByText(/stories? matching “Priya”/)).toBeVisible();

  // Body keyword
  await search.fill('onion');
  await expect(page.getByRole('heading', { name: 'The First Ten Customers Will Not Find You' })).toBeVisible();

  // No results state echoes the query and offers a way out
  await search.fill('xylophonequartz');
  await expect(page.getByRole('heading', { name: 'No stories match “xylophonequartz”' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  await expect(search).toHaveValue('');
  await expect(page).toHaveURL('/explore');
  expect(consoleErrors).toEqual([]);
});

test('topic filter and sort update results and URL', async ({ page, consoleErrors }) => {
  await page.goto('/explore');
  await page.getByRole('group', { name: 'Filter by topic' }).getByRole('button', { name: 'Design' }).click();
  await expect(page).toHaveURL(/topic=design/);
  await expect(page.getByText(/3\s+stories in Design/)).toBeVisible();

  await page.getByRole('radio', { name: 'Most discussed' }).click();
  await expect(page).toHaveURL(/sort=discussed/);
  const firstTitle = page.locator('article h3').first();
  await expect(firstTitle).toHaveText('Notes on Choosing a Typeface for the Screen');

  // Shareable: reload keeps the filters
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Most discussed' })).toHaveAttribute('aria-checked', 'true');
  expect(consoleErrors).toEqual([]);
});

test('explore loads more stories as you scroll (infinite scroll)', async ({ page, consoleErrors }) => {
  await page.goto('/explore');
  await expect(page.locator('main article').first()).toBeVisible();
  // Keep scrolling until every story has loaded and the end marker appears.
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(400);
  }
  await expect.poll(() => page.locator('main article').count()).toBeGreaterThanOrEqual(18);
  await expect(page.getByText('You’ve reached the end')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('header quick search shows live results and opens a story', async ({ page, consoleErrors }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search INK & SOUL' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Search' }).fill('database');
  await dialog.getByRole('link', { name: /The Boring Database Is the One That Wins/ }).click();
  await expect(page).toHaveURL('/stories/the-boring-database-is-the-one-that-wins');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Boring Database Is the One That Wins');
  // Code blocks are syntax highlighted
  await expect(page.locator('pre code .hljs-keyword').first()).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('tags and topics link through to filtered pages', async ({ page, consoleErrors }) => {
  await page.goto('/topics');
  await page.locator('main a[href="/tags/typography"]').click();
  await expect(page).toHaveURL('/tags/typography');
  await expect(page.getByText(/1\s+story tagged #typography/)).toBeVisible();
  await page.goto('/topics/culture');
  await expect(page.getByRole('heading', { name: 'In Praise of the Slow Internet' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});
