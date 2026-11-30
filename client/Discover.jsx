import { useCallback, useEffect, useRef, useState } from 'react';
import { getFeed, sendSwipe } from './api.js';
import MatchDialog from './MatchDialog.jsx';
import Status from './Status.jsx';
import SwipeCard, { EXIT_MS } from './SwipeCard.jsx';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Discover({ onSeeMatches }) {
  const [profiles, setProfiles] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [leaving, setLeaving] = useState(null); // 'like' | 'pass' while a card flies out
  const [match, setMatch] = useState(null);
  const [notice, setNotice] = useState(null);
  const busy = useRef(false); // blocks double swipes before React re-renders

  const load = useCallback(() => {
    setLoadFailed(false);
    setProfiles(null);
    getFeed()
      .then((data) => setProfiles(data.profiles))
      .catch(() => setLoadFailed(true));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 1800);
    return () => clearTimeout(timer);
  }, [notice]);

  const current = profiles?.[0];

  const decide = useCallback(async (action) => {
    if (!current || busy.current || match) return;
    busy.current = true;
    setLeaving(action);
    setNotice(null);
    const removeCard = () => setProfiles((list) => list.filter((p) => p.id !== current.id));

    try {
      const [result] = await Promise.all([sendSwipe(current.id, action), wait(EXIT_MS)]);
      removeCard();
      if (result.matched) setMatch(current);
      else setNotice({ type: action, text: action === 'like' ? `You liked ${current.name}` : `You passed on ${current.name}` });
    } catch (error) {
      if (error.status === 409) {
        removeCard();
        setNotice({ type: 'error', text: `You already swiped on ${current.name}` });
      } else {
        // The card slides back so the swipe can be tried again.
        setNotice({ type: 'error', text: 'Could not save your swipe. Try again.' });
      }
    } finally {
      setLeaving(null);
      busy.current = false;
    }
  }, [current, match]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.repeat) return;
      if (event.key === 'ArrowLeft') decide('pass');
      if (event.key === 'ArrowRight') decide('like');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [decide]);

  if (loadFailed) {
    return <Status title="Could not load profiles" text="Check that the server is running." action="Try again" onAction={load} />;
  }
  if (!profiles) return <Status title="Finding people…" />;

  return (
    <section className="discover">
      {current ? (
        <>
          <div className="deck">
            <SwipeCard key={current.id} profile={current} leaving={leaving} onDecide={decide} />
          </div>
          <div className="actions">
            <button className="pass" onClick={() => decide('pass')} disabled={Boolean(leaving)}>✕ Pass</button>
            <button className="like" onClick={() => decide('like')} disabled={Boolean(leaving)}>♥ Like</button>
          </div>
          <p className="hint">Swipe the card, or use the buttons or arrow keys.</p>
        </>
      ) : (
        <Status
          title="You’ve seen everyone"
          text="There are no more profiles right now."
          action="See your matches"
          onAction={onSeeMatches}
        />
      )}

      <div className="notices" aria-live="polite">
        {notice && <p className={`notice ${notice.type}`}>{notice.text}</p>}
      </div>

      {match && <MatchDialog profile={match} onClose={() => setMatch(null)} onSeeMatches={onSeeMatches} />}
    </section>
  );
}
