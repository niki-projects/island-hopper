/** The stop details a postcard needs, in trip order. */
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

/** Builds a postcard from the trip's stops. It has no state of its own: it is always derived from the trip. */
export function writePostcard(stops: readonly PostcardStop[]): Postcard {
  const count = stops.length;
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${count} ${count === 1 ? 'stop' : 'stops'}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText(postcard: Postcard): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
