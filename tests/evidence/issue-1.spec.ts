import { expect, test } from './fixtures';

// Runtime evidence for issue #1, the trip postcard.
// Run: npm run evidence -- tests/evidence/issue-1.spec.ts

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const write = trip.getByRole('button', { name: 'Write my postcard' });
  const postcard = trip.getByRole('article', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await expect(write).toHaveCount(0);
  await highlight(trip);
  await shot('01-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('02-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the postcard for Nicosia, Troodos, Paphos');
  await highlight(postcard);
  await shot('03-postcard-example');

  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard announces "Postcard copied."');
  await highlight(page.getByRole('status'));
  await shot('04-postcard-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Add Ayia Napa to My Trip' }).click();
  await expect(postcard.getByText('Nicosia → Paphos → Troodos → Ayia Napa')).toBeVisible();
  await caption('Criterion 3: the open postcard follows a reorder and a new stop');
  await highlight(postcard);
  await shot('05-postcard-updates');

  for (const name of ['Larnaca', 'Limassol']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await expect(postcard.getByText('6 stops, 0 regrets.')).toBeVisible();
  await caption('Edge case: all six stops wrap inside the postcard');
  await highlight(postcard);
  await shot('06-six-stops');

  await page.reload();
  await expect(trip.getByText('6 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('07-after-reload');
});
