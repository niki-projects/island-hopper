import { describe, expect, it } from 'vitest';
import { postcardLines, postcardText } from '../../src/lib/postcard';

const nicosia = { name: 'Nicosia', emoji: '🏙️' };
const troodos = { name: 'Troodos', emoji: '⛰️' };
const paphos = { name: 'Paphos', emoji: '🏛️' };

describe('postcardText', () => {
  it('matches the example in the issue line by line', () => {
    expect(postcardText([nicosia, troodos, paphos]).split('\n')).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
  });

  it('uses the singular sign-off for a one-stop trip', () => {
    expect(postcardText([paphos])).toBe('Greetings from Cyprus!\nPaphos\n🏛️\n1 stop, 0 regrets.');
  });

  it('follows the trip order', () => {
    expect(postcardLines([paphos, nicosia])).toEqual({
      greeting: 'Greetings from Cyprus!',
      route: 'Paphos → Nicosia',
      emojis: '🏛️🏙️',
      signOff: '2 stops, 0 regrets.',
    });
  });
});
