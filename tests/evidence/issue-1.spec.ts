import { expect, test } from './fixtures';

// Runtime evidence for issue 1: Trip postcard.
// Run: npm run evidence -- tests/evidence/issue-1.spec.ts

test('write, update and copy a trip postcard', async ({ page, context, shot, caption, highlight }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await shot('01-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = trip.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, Write my postcard appears in My Trip');
  await highlight(write);
  await shot('02-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the example postcard, line by line');
  await highlight(postcard);
  await shot('03-example-postcard');

  await postcard.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard announces "Postcard copied."');
  await highlight(page.getByRole('status'));
  await shot('04-postcard-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Add Ayia Napa to My Trip' }).click();
  await expect(postcard.getByText('4 stops, 0 regrets.')).toBeVisible();
  await caption('Criterion 3: reorder and add, and the postcard updates straight away');
  await highlight(postcard);
  await shot('05-postcard-updates');

  for (const name of ['Larnaca', 'Limassol']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await expect(postcard.getByText('6 stops, 0 regrets.')).toBeVisible();
  await caption('Edge case: all six destinations, the route wraps');
  await highlight(postcard);
  await shot('06-six-stops');

  await page.reload();
  await expect(trip.getByText('6 stops')).toBeVisible();
  await caption('Criterion 5: after reload the postcard is closed and the trip is still there');
  await highlight(trip.getByRole('button', { name: 'Write my postcard' }));
  await shot('07-after-reload');

  await trip.getByRole('button', { name: 'Reset trip' }).click();
  await page.getByRole('button', { name: 'Yes, reset trip' }).click();
  await caption('Criterion 3: an empty trip has no postcard');
  await highlight(trip);
  await shot('08-empty-again');
});
