import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

function setup(savedTrip?: string[]) {
  if (savedTrip) localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(savedTrip));
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return screen.getByRole('region', { name: 'Greetings from Cyprus!' });
}

/** The postcard's lines, as the eye sees them. */
function postcardLines() {
  return Array.from(postcard().querySelectorAll('h3, p')).map((element) => element.textContent);
}

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has stops (criterion 1)', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('shows the example postcard line by line, with a heading (criteria 2 and 6)', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);

    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLines()).toEqual(EXAMPLE);
    const heading = within(postcard()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' });
    expect(heading).toHaveFocus();
    expect(within(postcard()).getByRole('button', { name: 'Copy postcard' })).toBeInTheDocument();
  });

  it('signs off a one-stop trip in the singular (criterion 2)', async () => {
    const { user } = setup(['larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(within(postcard()).getByText('1 stop, 0 regrets.')).toBeInTheDocument();
  });

  it('updates straight away when stops are added, removed or reordered (criterion 3)', async () => {
    const { user } = setup(['nicosia', 'troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()).toEqual(EXAMPLE);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the last stop is removed, and stays closed when a stop is added again (criterion 3)', async () => {
    const { user } = setup(['limassol']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Remove Limassol from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Limassol to My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('closes when the trip is reset (criterion 3)', async () => {
    const { user } = setup(['limassol', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it, again on a second press (criterion 4)', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(await navigator.clipboard.readText()).toBe(EXAMPLE.join('\n'));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Postcard copied.');

    const firstMessage = status.firstChild;
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(status).toHaveTextContent('Postcard copied.');
    // The message is a fresh node, so screen readers announce it again.
    expect(status.firstChild).not.toBe(firstMessage);
  });

  it('tells the user to copy by hand when copying fails (criterion 4)', async () => {
    const { user } = setup(['nicosia']);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('is not saved: a fresh visit starts with the postcard closed (criterion 5)', async () => {
    const { user } = setup(['nicosia', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['nicosia', 'paphos']);
  });

  it('can be closed, returning focus to Write my postcard (criterion 6)', async () => {
    const { user } = setup(['nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Close postcard' }));

    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveFocus();
  });

  it('hides the decorative emoji line from screen readers', async () => {
    const { user } = setup(['nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(within(postcard()).getByText('🏙️')).toHaveAttribute('aria-hidden', 'true');
  });
});
