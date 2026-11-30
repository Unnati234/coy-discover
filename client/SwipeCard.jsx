import { useRef, useState } from 'react';

export const EXIT_MS = 280;

const DISTANCE = 100; // px: a drag this far counts as a swipe
const FLICK = 0.5; // px per ms: a quick flick also counts
const FLICK_MIN = 40; // px

export default function SwipeCard({ profile, leaving, onDecide }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const start = useRef(null);

  const onPointerDown = (event) => {
    if (leaving || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    setDrag({ x: 0, y: 0, active: true });
  };

  const onPointerMove = (event) => {
    if (!start.current) return;
    setDrag({ x: event.clientX - start.current.x, y: (event.clientY - start.current.y) * 0.25, active: true });
  };

  const release = (event, cancelled) => {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const speed = Math.abs(dx) / Math.max(event.timeStamp - start.current.time, 1);
    start.current = null;
    setDrag({ x: 0, y: 0, active: false });
    if (cancelled) return;
    if (Math.abs(dx) >= DISTANCE || (Math.abs(dx) >= FLICK_MIN && speed >= FLICK)) {
      onDecide(dx > 0 ? 'like' : 'pass');
    }
  };

  let transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 18}deg)`;
  if (leaving) {
    const side = leaving === 'like' ? 1 : -1;
    transform = `translate(${side * 130}%, -20px) rotate(${side * 18}deg)`;
  }

  const stamp = (type) => (leaving === type ? 1 : Math.max(0, Math.min(1, ((type === 'like' ? 1 : -1) * drag.x) / DISTANCE)));

  return (
    <article
      className={`card${drag.active ? ' dragging' : ''}${leaving ? ' leaving' : ''}`}
      style={{ transform, '--exit': `${EXIT_MS}ms` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => release(event, false)}
      onPointerCancel={(event) => release(event, true)}
    >
      <div className="photo">
        <img src={profile.photo} alt={`Placeholder photo of ${profile.name}`} draggable="false" />
        <span className="stamp like" style={{ opacity: stamp('like') }} aria-hidden="true">LIKE</span>
        <span className="stamp pass" style={{ opacity: stamp('pass') }} aria-hidden="true">PASS</span>
      </div>
      <div className="details">
        <h2>{profile.name}, {profile.age}</h2>
        <p className="place">{profile.college || profile.city}</p>
        <p>{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((interest) => <li key={interest}>{interest}</li>)}
        </ul>
      </div>
    </article>
  );
}
