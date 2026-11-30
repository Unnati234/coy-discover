import { useEffect, useRef } from 'react';

export default function MatchDialog({ profile, onClose, onSeeMatches }) {
  const dialog = useRef(null);

  // A native modal dialog traps focus and closes on Escape.
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="match" onClose={onClose} aria-labelledby="match-title">
      <img src={profile.photo} alt="" />
      <h2 id="match-title">It’s a match!</h2>
      <p>You and {profile.name} liked each other.</p>
      <button className="primary" onClick={onClose} autoFocus>Keep swiping</button>
      <button className="secondary" onClick={onSeeMatches}>See matches</button>
    </dialog>
  );
}
