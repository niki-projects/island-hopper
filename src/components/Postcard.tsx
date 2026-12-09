import { useEffect, useRef } from 'react';
import { postcardText, type Postcard as PostcardData } from '../lib/postcard';

interface PostcardProps {
  postcard: PostcardData;
  onCopy: (text: string) => void;
  onClose: () => void;
}

export default function Postcard({ postcard, onCopy, onClose }: PostcardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the postcard when it opens, so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" ref={headingRef} tabIndex={-1} className="postcard__line postcard__greeting">
        {postcard.greeting}
      </h3>
      <p className="postcard__line">{postcard.route}</p>
      {/* Decorative: the route line above already names every stop. */}
      <p className="postcard__line postcard__emojis" aria-hidden="true">
        {postcard.emojis}
      </p>
      <p className="postcard__line">{postcard.signOff}</p>
      <div className="postcard__actions">
        <button type="button" className="button button--primary" onClick={() => onCopy(postcardText(postcard))}>
          Copy postcard
        </button>
        <button type="button" className="button" onClick={onClose}>
          Close postcard
        </button>
      </div>
    </section>
  );
}
