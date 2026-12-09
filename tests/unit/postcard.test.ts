import { describe, expect, it } from 'vitest';
import { findDestination } from '../../src/data/destinations';
import { postcardText, writePostcard } from '../../src/lib/postcard';

function stops(...ids: string[]) {
  return ids.map((id) => findDestination(id)!);
}

describe('writePostcard', () => {
  it('writes the example postcard for Nicosia, Troodos and Paphos', () => {
    const postcard = writePostcard(stops('nicosia', 'troodos', 'paphos'));
    expect(postcard).toEqual({
      heading: 'Greetings from Cyprus!',
      route: 'Nicosia → Troodos → Paphos',
      emojis: '🏙️⛰️🏛️',
      signOff: '3 stops, 0 regrets.',
    });
  });

  it('follows the trip order', () => {
    const postcard = writePostcard(stops('paphos', 'nicosia'));
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
  });

  it('uses the singular for a one-stop trip', () => {
    const postcard = writePostcard(stops('larnaca'));
    expect(postcard.route).toBe('Larnaca');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });

  it('covers all six destinations', () => {
    const postcard = writePostcard(stops('nicosia', 'larnaca', 'limassol', 'paphos', 'troodos', 'ayia-napa'));
    expect(postcard.route).toBe('Nicosia → Larnaca → Limassol → Paphos → Troodos → Ayia Napa');
    expect(postcard.signOff).toBe('6 stops, 0 regrets.');
  });
});

describe('postcardText', () => {
  it('puts each part of the postcard on its own line', () => {
    expect(postcardText(writePostcard(stops('nicosia', 'troodos', 'paphos')))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });
});
