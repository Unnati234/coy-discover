import { useCallback, useEffect, useState } from 'react';
import { getMatches } from './api.js';
import Status from './Status.jsx';

export default function Matches({ onBrowse }) {
  const [matches, setMatches] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    setMatches(null);
    getMatches()
      .then((data) => setMatches(data.matches))
      .catch(() => setFailed(true));
  }, []);

  useEffect(load, [load]);

  if (failed) return <Status title="Could not load matches" action="Try again" onAction={load} />;
  if (!matches) return <Status title="Loading matches…" />;
  if (matches.length === 0) {
    return <Status title="No matches yet" text="A match appears here when you both like each other." action="Browse profiles" onAction={onBrowse} />;
  }

  return (
    <section className="matches">
      <p className="count">{matches.length} mutual {matches.length === 1 ? 'match' : 'matches'}</p>
      <ul>
        {matches.map((profile) => (
          <li key={profile.id}>
            <img src={profile.photo} alt="" />
            <div>
              <h2>{profile.name}, {profile.age}</h2>
              <p className="place">{profile.college || profile.city}</p>
              <p>{profile.interests.join(' · ')}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
