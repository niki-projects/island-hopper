import {
  COPIED_MESSAGE,
  COPY_FAILED_MESSAGE,
  postcardLines,
  postcardText,
  type PostcardStop,
} from '../lib/postcard';

interface PostcardProps {
  id: string;
  stops: readonly PostcardStop[];
  onAnnounce: (message: string) => void;
}

export default function Postcard({ id, stops, onAnnounce }: PostcardProps) {
  const lines = postcardLines(stops);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(postcardText(stops));
      onAnnounce(COPIED_MESSAGE);
    } catch {
      onAnnounce(COPY_FAILED_MESSAGE);
    }
  };

  return (
    <article id={id} className="postcard" aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`} className="postcard__greeting">
        {lines.greeting}
      </h3>
      <p className="postcard__route">{lines.route}</p>
      {/* Decorative: the route line already names every stop. The emojis stay in the copied text. */}
      <p className="postcard__emojis" aria-hidden="true">
        {lines.emojis}
      </p>
      <p className="postcard__sign-off">{lines.signOff}</p>
      <button type="button" className="button button--primary postcard__copy" onClick={handleCopy}>
        Copy postcard
      </button>
    </article>
  );
}
