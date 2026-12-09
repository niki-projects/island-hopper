import { formatStopCount } from './trip';

/** What a postcard needs to know about each stop, in trip order. */
export interface PostcardStop {
  name: string;
  emoji: string;
}

export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

/** Builds a postcard from the trip's stops. It is derived data with no state of its own. */
export function buildPostcard(stops: readonly PostcardStop[]): Postcard {
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready to copy. */
export function postcardText(postcard: Postcard): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
