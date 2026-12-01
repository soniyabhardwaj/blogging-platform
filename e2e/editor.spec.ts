import { expect, signUp, test } from './fixtures';

const BODY =
  'Every interface makes a promise about time. A slow page promises that your attention is cheap; a fast one promises the opposite. ' +
  'This story is a short test of the INK & SOUL editor, written to check that autosave, publishing, editing and deleting all work end to end.';

test('write, autosave, publish, edit and delete a story', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto('/write');

  await page.getByLabel('Title', { exact: true }).fill('A Short Note on Fast Interfaces');
  await page.getByLabel('Subtitle').fill('Speed is a form of respect.');
  const body = page.getByRole('textbox', { name: 'Story body' });
  await body.click();
  await body.pressSequentially('Speed matters. ');
  await page.getByRole('button', { name: 'Bold' }).click();
  await body.pressSequentially('Always. ');
  await page.getByRole('button', { name: 'Bold' }).click();
  // Insert the long paragraph in one go (typing it key by key is slow in dev mode).
  await page.keyboard.insertText(BODY);
  await expect(body.locator('strong')).toHaveText('Always. ');

  // Autosave creates the draft and moves the URL to /write/:id without remounting
  await expect(page).toHaveURL(/\/write\/a-/, { timeout: 10_000 });
  await expect(page.getByText(/Saved \d/)).toBeVisible();
  await expect(page.getByText(/\d+ words · 1 min read/)).toBeVisible();

  // Preview shows the reader view
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(page.getByText('Preview: this is how readers will see your story')).toBeVisible();
  await page.getByRole('button', { name: 'Edit' }).click();

  // Publish dialog validates, then publishes
  await page.getByRole('button', { name: 'Publish' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ready to publish?' });
  await dialog.getByLabel('Topic').selectOption('culture');
  await dialog.getByLabel('Tags').fill('performance');
  await dialog.getByLabel('Tags').press('Enter');
  await dialog.getByRole('button', { name: 'Publish now' }).click();
  await expect(page).toHaveURL('/stories/a-short-note-on-fast-interfaces');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A Short Note on Fast Interfaces');
  await expect(page.locator('.prose-ink strong')).toHaveText('Always.');

  // It shows up in Explore search
  await page.goto('/explore?q=fast+interfaces');
  await expect(page.getByRole('heading', { name: 'A Short Note on Fast Interfaces' })).toBeVisible();

  // Edit the published story
  await page.goto('/stories/a-short-note-on-fast-interfaces');
  await page.getByRole('link', { name: 'Edit', exact: true }).first().click();
  await page.getByLabel('Subtitle').fill('Speed is a form of respect for the reader.');
  await expect(page.getByText('Unpublished changes')).toBeVisible();
  await page.getByRole('button', { name: 'Update' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Update story' }).click();
  await expect(page).toHaveURL('/stories/a-short-note-on-fast-interfaces');
  await expect(page.getByRole('main').getByText('Speed is a form of respect for the reader.')).toBeVisible();

  // Delete from the dashboard
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Actions for “A Short Note on Fast Interfaces”' }).first().click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete story' }).click();
  await expect(page.getByText('Story deleted.')).toBeVisible();
  await page.goto('/stories/a-short-note-on-fast-interfaces');
  await expect(page.getByRole('heading', { name: 'This story isn’t available' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('publishing an empty story shows validation errors', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto('/write');
  await page.getByLabel('Title', { exact: true }).fill('Hi');
  await page.getByRole('button', { name: 'Publish' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Publish now' }).click();
  await expect(page.getByText('Titles need at least 5 characters.')).toBeVisible();
  await expect(page.getByText(/Stories need at least 30 words/)).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('leaving with unsaved changes asks for confirmation', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto('/write');
  await page.getByLabel('Title', { exact: true }).fill('Unsaved thoughts');
  // Navigate away immediately, before autosave fires
  await page.getByRole('link', { name: 'Your stories' }).click();
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page).toHaveURL(/\/write/);
  await page.getByRole('link', { name: 'Your stories' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save and leave' }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByRole('link', { name: 'Unsaved thoughts' }).first()).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('editor keyboard shortcuts: save, preview, shortcut sheet', async ({ page, consoleErrors }) => {
  await signUp(page);
  await page.goto('/write');
  await page.getByLabel('Title', { exact: true }).fill('Shortcut test');
  await page.keyboard.press('Control+s');
  await expect(page.getByText('Draft saved.')).toBeVisible();
  await page.keyboard.press('Control+Shift+P');
  await expect(page.getByText('Preview: this is how readers will see your story')).toBeVisible();
  await page.keyboard.press('Control+/');
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});
