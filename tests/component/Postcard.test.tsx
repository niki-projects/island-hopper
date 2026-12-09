import { render, screen, waitFor, within } from '@testing-library/react';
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

/** The postcard's lines, in order, as shown on screen. */
function postcardLines() {
  const postcard = screen.getByRole('region', { name: 'Greetings from Cyprus!' });
  return Array.from(postcard.querySelectorAll('.postcard__line')).map((line) => line.textContent);
}

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has a stop', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('shows the example postcard for Nicosia, Troodos and Paphos', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();
    expect(postcardLines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
  });

  it('uses the singular sign-off for one stop', async () => {
    const { user } = setup(['limassol']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Limassol', '⛵', '1 stop, 0 regrets.']);
  });

  it('updates straight away when stops are added, removed or reordered', async () => {
    const { user } = setup(['nicosia', 'troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()[1]).toBe('Nicosia → Troodos → Paphos');
    expect(postcardLines()[3]).toBe('3 stops, 0 regrets.');

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()[1]).toBe('Nicosia → Paphos → Troodos');
    expect(postcardLines()[2]).toBe('🏙️🏛️⛰️');

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()[1]).toBe('Paphos → Troodos');
    expect(postcardLines()[3]).toBe('2 stops, 0 regrets.');
  });

  it('closes when the trip becomes empty and stays closed when a stop is added again', async () => {
    const { user } = setup(['larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Remove Larnaca from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Larnaca to My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('closes after a trip reset', async () => {
    const { user } = setup(['larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard to the clipboard and announces it, every time', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.'));
    expect(await navigator.clipboard.readText()).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );

    // A second press clears the live region, then announces the message again.
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.'));
  });

  it('explains what to do when copying fails', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself."),
    );
  });

  it('closes with Close postcard and returns focus to Write my postcard', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Close postcard' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveFocus();
  });

  it('is not saved between visits', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['paphos']);
    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
  });
});
