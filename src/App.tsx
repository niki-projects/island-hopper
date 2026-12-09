import { useEffect, useState } from 'react';
import DestinationList from './components/DestinationList';
import Header from './components/Header';
import TripPanel from './components/TripPanel';
import { DESTINATIONS, findDestination } from './data/destinations';
import { loadTrip, saveTrip } from './lib/storage';
import { addStop, moveStop, removeStop, type Direction, type Trip } from './lib/trip';

const KNOWN_IDS = DESTINATIONS.map((destination) => destination.id);

function nameOf(id: string): string {
  return findDestination(id)?.name ?? id;
}

export default function App() {
  const [trip, setTrip] = useState<Trip>(() => loadTrip(KNOWN_IDS));
  const [status, setStatus] = useState({ message: '', id: 0 });

  /** Puts a message in the live region. Repeating the same message announces it again. */
  const announce = (message: string) => {
    setStatus((previous) => ({ message, id: previous.id + 1 }));
  };

  useEffect(() => {
    saveTrip(trip);
  }, [trip]);

  const handleAdd = (id: string) => {
    if (trip.includes(id)) return;
    setTrip(addStop(trip, id));
    announce(`Added ${nameOf(id)} to My Trip.`);
  };

  const handleRemove = (id: string) => {
    setTrip(removeStop(trip, id));
    announce(`Removed ${nameOf(id)} from My Trip.`);
  };

  const handleMove = (id: string, direction: Direction) => {
    const next = moveStop(trip, id, direction);
    if (next === trip) return;
    setTrip(next);
    announce(`Moved ${nameOf(id)} to stop ${next.indexOf(id) + 1} of ${next.length}.`);
  };

  const handleReset = () => {
    setTrip([]);
    announce('Trip reset. All stops removed.');
  };

  const handleCopyPostcard = async (text: string) => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard not available');
      await navigator.clipboard.writeText(text);
      announce('Postcard copied.');
    } catch {
      announce("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <>
      <a className="skip-link" href="#trip-heading">
        Skip to My Trip
      </a>
      <Header />
      <main className="layout">
        <DestinationList destinations={DESTINATIONS} trip={trip} onAdd={handleAdd} />
        <TripPanel
          trip={trip}
          status={status.message}
          statusId={status.id}
          onRemove={handleRemove}
          onMove={handleMove}
          onReset={handleReset}
          onCopyPostcard={(text) => void handleCopyPostcard(text)}
        />
      </main>
      <footer className="site-footer">
        <p>Island Hopper is a practice app. Your trip is saved only in this browser.</p>
      </footer>
    </>
  );
}
