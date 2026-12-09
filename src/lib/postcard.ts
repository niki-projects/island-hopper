import type { Destination } from '../data/destinations';
import { formatStopCount } from './trip';

export const POSTCARD_GREETING = 'Greetings from Cyprus!';

export interface Postcard {
  greeting: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** Writes the postcard for the given stops, in trip order. It is derived, never stored. */
export function writePostcard(stops: readonly Pick<Destination, 'name' | 'emoji'>[]): Postcard {
  return {
    greeting: POSTCARD_GREETING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText(postcard: Postcard): string {
  return [postcard.greeting, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
