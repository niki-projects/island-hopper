import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return within(tripRegion()).queryByRole('article', { name: 'Greetings from Cyprus!' });
}

/** The postcard's visible lines, in order. */
function postcardLines() {
  return Array.from(postcard()?.querySelectorAll('h3, p') ?? []).map((element) => element.textContent);
}

async function addStops(user: ReturnType<typeof userEvent.setup>, names: string[]) {
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
}

describe('Trip postcard', () => {
  it('only offers Write my postcard when the trip has a stop', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await addStops(user, ['Paphos']);
    const write = within(tripRegion()).getByRole('button', { name: 'Write my postcard' });
    expect(write).toHaveAttribute('aria-expanded', 'false');
    expect(postcard()).not.toBeInTheDocument();
  });

  it('shows the example postcard line by line, with a heading', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos', 'Paphos']);

    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveAttribute('aria-expanded', 'true');
    expect(within(postcard()!).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toBeInTheDocument();
    expect(postcardLines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
  });

  it('hides the decorative emoji line from screen readers', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()!).getByText('🏙️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the singular sign-off for a one-stop trip', async () => {
    const { user } = setup();
    await addStops(user, ['Larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()!).getByText('1 stop, 0 regrets.')).toBeInTheDocument();
  });

  it('updates the open postcard when stops are added, removed or reordered', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await addStops(user, ['Paphos']);
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes the postcard when the trip becomes empty', async () => {
    const { user } = setup();
    await addStops(user, ['Troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcard()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Troodos from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    // Adding a stop again offers the button but does not reopen the postcard.
    await addStops(user, ['Paphos']);
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveAttribute('aria-expanded', 'false');
    expect(postcard()).not.toBeInTheDocument();
  });

  it('copies the postcard text, emojis included, and announces it', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos', 'Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await navigator.clipboard.readText()).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('announces the message again when Copy postcard is pressed twice', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    const status = screen.getByRole('status');

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    const first = status.textContent;
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(status).toHaveTextContent('Postcard copied.');
    expect(status.textContent).not.toBe(first);
  });

  it('explains what to do when copying fails', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('explains what to do when there is no clipboard', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });

    try {
      await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
      expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original);
    }
  });

  it('can be closed again with Write my postcard', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia']);
    const write = screen.getByRole('button', { name: 'Write my postcard' });

    await user.click(write);
    expect(postcard()).toBeInTheDocument();
    await user.click(write);
    expect(postcard()).not.toBeInTheDocument();
    expect(write).toHaveAttribute('aria-expanded', 'false');
  });
});
