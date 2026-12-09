import { describe, expect, it } from 'vitest';
import { findDestination, type Destination } from '../../src/data/destinations';
import { postcardText, writePostcard } from '../../src/lib/postcard';

function stops(...ids: string[]): Destination[] {
  return ids.map((id) => findDestination(id)!);
}

describe('writePostcard', () => {
  it('writes the example postcard for Nicosia, Troodos and Paphos', () => {
    expect(postcardText(writePostcard(stops('nicosia', 'troodos', 'paphos')))).toBe(
      ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'].join('\n'),
    );
  });

  it('uses the singular sign-off for a one-stop trip', () => {
    const postcard = writePostcard(stops('larnaca'));
    expect(postcard.route).toBe('Larnaca');
    expect(postcard.emojis).toBe('🦩');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });

  it('follows the trip order', () => {
    const postcard = writePostcard(stops('paphos', 'nicosia'));
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
  });

  it('lists all six destinations', () => {
    const postcard = writePostcard(stops('nicosia', 'larnaca', 'limassol', 'paphos', 'troodos', 'ayia-napa'));
    expect(postcard.route).toBe('Nicosia → Larnaca → Limassol → Paphos → Troodos → Ayia Napa');
    expect(postcard.signOff).toBe('6 stops, 0 regrets.');
  });
});
