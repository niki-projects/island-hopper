import { expect, test, type Page } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty.

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function trip(page: Page) {
  return page.getByRole('region', { name: 'My Trip' });
}

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('copies the postcard to the real clipboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  await trip(page).getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page).locator('h3, p')).toHaveText(EXAMPLE);

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  // The operating system's clipboard may store line breaks as CRLF (Windows), so compare lines.
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split(/\r?\n/)).toEqual(EXAMPLE);
});

test('the postcard is closed after a reload and the trip is kept', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(trip(page).getByText('2 stops')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Paphos to My Trip' }).focus();
  await page.keyboard.press('Enter');

  // Tab from the last stop's Remove button to Write my postcard.
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();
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

  test('a six-stop postcard fits without horizontal scrolling and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);

    const write = page.getByRole('button', { name: 'Write my postcard' });
    await write.scrollIntoViewIfNeeded();
    await expect(write).toBeInViewport();
    await write.click();

    await expect(postcard(page).getByText('6 stops, 0 regrets.')).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);
    const route = await postcard(page).locator('.postcard__route').boundingBox();
    expect(route && route.x + route.width).toBeLessThanOrEqual(320);

    const copy = page.getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
