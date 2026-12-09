import { expect, test } from './fixtures';

// Runtime evidence for issue #1, Trip postcard. Run: npm run evidence -- tests/evidence/issue-1.spec.ts
// Assertions here only wait for the right moment; the real tests are in tests/component and tests/e2e.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update, copy and reload the trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await shot('1-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = trip.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, Write my postcard appears in My Trip');
  await highlight(write);
  await shot('1-button-appears');

  await write.click();
  await expect(postcard.getByText('3 stops, 0 regrets.')).toBeVisible();
  await caption('Criterion 2: Nicosia → Troodos → Paphos, exactly as in the example');
  await highlight(postcard);
  await shot('2-example-postcard');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard.getByText('Nicosia → Paphos → Troodos')).toBeVisible();
  await caption('Criterion 3: reordering a stop updates the postcard straight away');
  await highlight(postcard);
  await shot('3-updated-after-reorder');

  const copy = postcard.getByRole('button', { name: 'Copy postcard' });
  await highlight(copy);
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard announces "Postcard copied." in the status message');
  await highlight(page.getByRole('status'));
  await shot('4-postcard-copied');

  await page.reload();
  await expect(trip.getByText('3 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await trip.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard.getByText('6 stops, 0 regrets.')).toBeVisible();
  await caption('Edge case: all six destinations; long routes wrap instead of overflowing');
  await highlight(postcard);
  await shot('edge-six-stops');

  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 3: when the trip becomes empty, the postcard closes');
  await highlight(trip);
  await shot('3-closed-when-empty');
});
