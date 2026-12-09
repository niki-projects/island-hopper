import { expect, test } from './fixtures';

// Runtime evidence for issue #1, Trip postcard. Run: npm run evidence -- tests/evidence/issue-1.spec.ts
// Assertions here only wait for the right moment; the real tests are in tests/unit, tests/component and tests/e2e.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update, copy and reload the trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: empty trip, no Write my postcard button');
  await highlight(trip);
  await shot('01-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = trip.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('02-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the example postcard, line by line');
  await highlight(postcard);
  await shot('03-example-postcard');

  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard).toContainText('Paphos → Troodos');
  await caption('Criterion 3: removed Nicosia, moved Paphos up; the postcard updates');
  await highlight(postcard);
  await shot('04-postcard-updates');

  const copy = postcard.getByRole('button', { name: 'Copy postcard' });
  await highlight(copy);
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: copied; the status says Postcard copied.');
  await highlight(page.getByRole('status'));
  await shot('05-postcard-copied');

  await page.reload();
  await expect(trip.getByRole('listitem')).toHaveCount(2);
  await caption('Criterion 5: after reload the postcard is closed, the trip is kept');
  await highlight(trip);
  await shot('06-after-reload');

  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).click();
  await expect(postcard).toContainText('1 stop, 0 regrets.');
  await caption('Criterion 2: one stop reads 1 stop, 0 regrets.');
  await highlight(postcard);
  await shot('07-one-stop');

  await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 3: the trip is empty, so the postcard closes');
  await highlight(trip);
  await shot('08-empty-trip-postcard-closed');
});

test('keyboard only: open and copy a six-stop postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).focus();
    await page.keyboard.press('Enter');
  }
  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  const heading = page.getByRole('heading', { name: 'Greetings from Cyprus!' });
  await expect(heading).toBeFocused();
  await caption('Criterion 6: opened with Enter; focus is on the postcard heading');
  await highlight(page.getByRole('region', { name: 'Greetings from Cyprus!' }));
  await shot('09-keyboard-six-stops');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 6: copied with Tab and Enter');
  await highlight(page.getByRole('button', { name: 'Copy postcard' }));
  await shot('10-keyboard-copied');
});
