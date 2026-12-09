import { describe, expect, it } from 'vitest';
import { findDestination } from '../../src/data/destinations';
import { buildPostcard, postcardText } from '../../src/lib/postcard';

function stops(...ids: string[]) {
  return ids.map((id) => {
    const destination = findDestination(id);
    if (!destination) throw new Error(`Unknown destination ${id}`);
    return destination;
  });
}

describe('buildPostcard', () => {
  it('matches the example from the issue, line by line', () => {
    const postcard = buildPostcard(stops('nicosia', 'troodos', 'paphos'));
    expect(postcardText(postcard).split('\n')).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
  });

  it('uses the singular sign-off for a one-stop trip', () => {
    const postcard = buildPostcard(stops('larnaca'));
    expect(postcard.route).toBe('Larnaca');
    expect(postcard.emojis).toBe('🦩');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });

  it('follows trip order', () => {
    const postcard = buildPostcard(stops('paphos', 'nicosia'));
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
    expect(postcard.signOff).toBe('2 stops, 0 regrets.');
  });
});
