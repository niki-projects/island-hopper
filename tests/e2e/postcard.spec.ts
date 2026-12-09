import { expect, test, type Page } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty.

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function trip(page: Page) {
  return page.getByRole('region', { name: 'My Trip' });
}

function postcard(page: Page) {
  return trip(page).getByRole('article', { name: 'Greetings from Cyprus!' });
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

/** Reads the system clipboard. Windows stores line breaks as CRLF, so they are normalised to LF. */
async function clipboardText(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replaceAll('\r\n', '\n');
}

test('write, update and copy a postcard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
  await trip(page).getByRole('button', { name: 'Write my postcard' }).click();

  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeVisible();
  await expect(postcard(page).locator('h3, p')).toHaveText(EXAMPLE);

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE.join('\n'));

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard(page).getByText('Nicosia → Paphos → Troodos')).toBeVisible();

  for (const name of ['Nicosia', 'Paphos', 'Troodos']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  await expect(postcard(page)).toHaveCount(0);
});

test('the postcard is closed after a reload, and the trip is still there', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Limassol', 'Ayia Napa']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(trip(page).getByText('2 stops')).toBeVisible();
  await expect(trip(page).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveAttribute('aria-expanded', 'false');
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Paphos to My Trip' }).focus();
  await page.keyboard.press('Enter');

  const write = page.getByRole('button', { name: 'Write my postcard' });
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).focus();
  await page.keyboard.press('Tab');
  await expect(write).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(postcard(page)).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(
    'Greetings from Cyprus!\nPaphos\n🏛️\n1 stop, 0 regrets.',
  );
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard fits without horizontal scrolling and can be copied', async ({ page }) => {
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
