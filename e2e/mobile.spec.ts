import { expect, test } from './fixtures';

test('mobile menu navigates and shows auth actions', async ({ page, consoleErrors }, info) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, `desktop nav is shown at ${info.project.name} width`);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await menu.getByRole('link', { name: 'Explore' }).click();
  await expect(page).toHaveURL('/explore');
  await expect(menu).toBeHidden();
  expect(consoleErrors).toEqual([]);
});

test('pages have no horizontal overflow on a phone', async ({ page, consoleErrors }) => {
  for (const path of ['/', '/explore', '/stories/the-boring-database-is-the-one-that-wins', '/writers/ananyamehta', '/topics', '/about', '/contact', '/login', '/signup']) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
  }
  expect(consoleErrors).toEqual([]);
});
