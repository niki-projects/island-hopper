import { formatStopCount } from './trip';

export const POSTCARD_GREETING = 'Greetings from Cyprus!';
export const COPIED_MESSAGE = 'Postcard copied.';
export const COPY_FAILED_MESSAGE = "Couldn't copy. Select the text and copy it yourself.";

export interface PostcardStop {
  name: string;
  emoji: string;
}

export interface PostcardLines {
  greeting: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** The postcard's lines for stops given in trip order. */
export function postcardLines(stops: readonly PostcardStop[]): PostcardLines {
  return {
    greeting: POSTCARD_GREETING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText(stops: readonly PostcardStop[]): string {
  const { greeting, route, emojis, signOff } = postcardLines(stops);
  return [greeting, route, emojis, signOff].join('\n');
}
