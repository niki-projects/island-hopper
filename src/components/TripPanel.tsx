import { useEffect, useRef, useState } from 'react';
import { findDestination } from '../data/destinations';
import type { PostcardStop } from '../lib/postcard';
import { formatStopCount, type Direction, type Trip } from '../lib/trip';
import Postcard from './Postcard';
import ResetConfirmation from './ResetConfirmation';
import TripMap from './TripMap';

interface TripPanelProps {
  trip: Trip;
  status: string;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: Direction) => void;
  onReset: () => void;
  onAnnounce: (message: string) => void;
}

/** Which control should receive focus after the next render. */
type PendingFocus =
  | { kind: 'move'; id: string; direction: Direction }
  | { kind: 'remove'; index: number }
  | { kind: 'heading' }
  | { kind: 'reset' };

export default function TripPanel({ trip, status, onRemove, onMove, onReset, onAnnounce }: TripPanelProps) {
  const [confirming, setConfirming] = useState(false);
  // Not persisted: the postcard is always closed on a new visit.
  const [postcardOpen, setPostcardOpen] = useState(false);
  // An empty trip closes the postcard, so adding a stop later does not reopen it.
  if (postcardOpen && trip.length === 0) {
    setPostcardOpen(false);
  }
  const postcardStops: PostcardStop[] = trip.flatMap((id) => findDestination(id) ?? []);
  const pendingFocus = useRef<PendingFocus | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (!target) return;

    const enabledButton = (selector: string) => {
      const button = listRef.current?.querySelector<HTMLButtonElement>(selector);
      return button && !button.disabled ? button : null;
    };

    let element: HTMLElement | null = null;
    if (target.kind === 'move') {
      // Follow the moved stop; if it reached the top or bottom, use its other move button.
      const other = target.direction === 'up' ? 'down' : 'up';
      element =
        enabledButton(`[data-stop="${target.id}"][data-action="${target.direction}"]`) ??
        enabledButton(`[data-stop="${target.id}"][data-action="${other}"]`);
    } else if (target.kind === 'remove') {
      // Focus the stop that took the removed one's place, or the new last stop.
      const removeButtons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-action="remove"]') ?? [];
      element = removeButtons[Math.min(target.index, removeButtons.length - 1)] ?? null;
    } else if (target.kind === 'reset') {
      element = resetRef.current;
    }
    (element ?? headingRef.current)?.focus();
  }, [trip, confirming]);

  const handleMove = (id: string, direction: Direction) => {
    pendingFocus.current = { kind: 'move', id, direction };
    onMove(id, direction);
  };

  const handleRemove = (id: string) => {
    pendingFocus.current = { kind: 'remove', index: trip.indexOf(id) };
    onRemove(id);
  };

  const handleConfirmReset = () => {
    pendingFocus.current = { kind: 'heading' };
    setConfirming(false);
    onReset();
  };

  const handleCancelReset = () => {
    pendingFocus.current = { kind: 'reset' };
    setConfirming(false);
  };

  return (
    <section className="trip" aria-labelledby="trip-heading">
      <div className="trip__header">
        <h2 id="trip-heading" ref={headingRef} tabIndex={-1}>
          My Trip
        </h2>
        <p className="trip__count">
          <span className="sr-only">Selected: </span>
          {formatStopCount(trip.length)}
        </p>
      </div>

      <p role="status" className="trip__status">
        {status}
      </p>

      <TripMap trip={trip} />

      {trip.length === 0 ? (
        <p className="trip__empty">Your trip is empty. Add a destination to start planning.</p>
      ) : (
        <ol className="trip__list" ref={listRef}>
          {trip.map((id, index) => {
            const destination = findDestination(id);
            if (!destination) return null;
            return (
              <li key={id} className="stop">
                <span className="stop__number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="stop__name">
                  <span aria-hidden="true">{destination.emoji} </span>
                  {destination.name}
                </span>
                <span className="stop__actions">
                  <button
                    type="button"
                    className="button button--icon"
                    data-stop={id}
                    data-action="up"
                    aria-label={`Move ${destination.name} up`}
                    disabled={index === 0}
                    onClick={() => handleMove(id, 'up')}
                  >
                    <span aria-hidden="true">↑</span>
                  </button>
                  <button
                    type="button"
                    className="button button--icon"
                    data-stop={id}
                    data-action="down"
                    aria-label={`Move ${destination.name} down`}
                    disabled={index === trip.length - 1}
                    onClick={() => handleMove(id, 'down')}
                  >
                    <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    type="button"
                    className="button button--icon button--remove"
                    data-stop={id}
                    data-action="remove"
                    aria-label={`Remove ${destination.name} from My Trip`}
                    onClick={() => handleRemove(id)}
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {trip.length > 0 && (
        <button
          type="button"
          className="button button--postcard"
          aria-expanded={postcardOpen}
          aria-controls={postcardOpen ? 'postcard' : undefined}
          onClick={() => setPostcardOpen((open) => !open)}
        >
          Write my postcard
        </button>
      )}

      {postcardOpen && trip.length > 0 && <Postcard id="postcard" stops={postcardStops} onAnnounce={onAnnounce} />}

      {trip.length > 0 &&
        (confirming ? (
          <ResetConfirmation stopCount={trip.length} onConfirm={handleConfirmReset} onCancel={handleCancelReset} />
        ) : (
          <button ref={resetRef} type="button" className="button button--reset" onClick={() => setConfirming(true)}>
            Reset trip
          </button>
        ))}
    </section>
  );
}
