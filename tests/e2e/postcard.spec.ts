import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function postcardLines(page: Page) {
  return postcard(page).locator('h3, p').allTextContents();
}

test('write and copy a postcard of the trip', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
  await page.getByRole('region', { name: 'My Trip' }).getByRole('button', { name: 'Write my postcard' }).click();

  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();
  expect(await postcardLines(page)).toEqual(EXAMPLE);

  await postcard(page).getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  // Windows' clipboard hands text back with \r\n line endings, so compare lines.
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split(/\r?\n/)).toEqual(EXAMPLE);

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard(page).getByText('Nicosia → Paphos → Troodos')).toBeVisible();
});

test('says how to copy by hand when the clipboard refuses', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Denied'));
  });
  await page.goto('/');
  await addStops(page, ['Larnaca']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page).getByText('1 stop, 0 regrets.')).toBeVisible();

  await postcard(page).getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test('the postcard closes on reload but the trip stays', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'My Trip' }).getByText('2 stops')).toBeVisible();
});

test('the postcard can be opened, copied and closed with the keyboard only', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Troodos to My Trip' }).focus();
  await page.keyboard.press('Enter');

  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await expect(postcard(page).getByRole('heading')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard wraps without horizontal scrolling and can be copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);
    const write = page.getByRole('button', { name: 'Write my postcard' });
    await write.scrollIntoViewIfNeeded();
    await write.click();

    await expect(postcard(page).getByText('6 stops, 0 regrets.')).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    const copy = postcard(page).getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
