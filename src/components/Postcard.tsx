import { useEffect, useRef } from 'react';
import type { Postcard as PostcardData } from '../lib/postcard';

interface PostcardProps {
  postcard: PostcardData;
  onCopy: () => void;
  onClose: () => void;
}

export default function Postcard({ postcard, onCopy, onClose }: PostcardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Land keyboard and screen reader users on the postcard when it opens.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" ref={headingRef} tabIndex={-1} className="postcard__heading">
        {postcard.heading}
      </h3>
      <p className="postcard__route">{postcard.route}</p>
      {/* Decorative: screen readers skip it, but it stays in the copied text. */}
      <p className="postcard__emojis" aria-hidden="true">
        {postcard.emojis}
      </p>
      <p className="postcard__sign-off">{postcard.signOff}</p>
      <div className="postcard__actions">
        <button type="button" className="button button--primary" onClick={onCopy}>
          Copy postcard
        </button>
        <button type="button" className="button" onClick={onClose}>
          Close postcard
        </button>
      </div>
    </section>
  );
}
