import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

/** Reads the clipboard. Windows stores text with CRLF line endings, so normalise them. */
async function clipboardText(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replace(/\r\n/g, '\n');
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test('writes and copies the postcard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  await page.getByRole('region', { name: 'My Trip' }).getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeVisible();
  await expect(postcard(page).locator('.postcard__line')).toHaveText(EXAMPLE);

  await postcard(page).getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE.join('\n'));
});

test('the postcard closes on reload but the trip stays', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Larnaca', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'My Trip' }).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Troodos to My Trip' }).focus();
  await page.keyboard.press('Enter');

  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(
    'Greetings from Cyprus!\nTroodos\n⛰️\n1 stop, 0 regrets.',
  );
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard fits and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page)).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    const copy = page.getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
