import { useEffect, useState } from 'react';
import Discover from './Discover.jsx';
import Matches from './Matches.jsx';

const ROUTES = ['home', 'discover', 'matches'];

// The current view lives in the URL, so a reload keeps you where you were.
function useRoute() {
  const read = () => {
    const route = window.location.hash.replace('#/', '');
    return ROUTES.includes(route) ? route : 'discover';
  };
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

const go = (route) => { window.location.hash = `/${route}`; };

function TabIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === 'home'
        ? <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />
        : <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm4 5-2.5 5.5L8 16l2.5-5.5z" />}
    </svg>
  );
}

export default function App() {
  const route = useRoute();
  const tab = route === 'home' ? 'home' : 'discover';

  return (
    <div className="app">
      {tab === 'home' ? (
        <main className="screen" aria-label="Home" />
      ) : (
        <main className="screen">
          <header className="header">
            <h1>Discover</h1>
            <nav className="switch" aria-label="Discover views">
              <button aria-current={route === 'discover' ? 'page' : undefined} onClick={() => go('discover')}>Cards</button>
              <button aria-current={route === 'matches' ? 'page' : undefined} onClick={() => go('matches')}>Matches</button>
            </nav>
          </header>
          {route === 'matches'
            ? <Matches onBrowse={() => go('discover')} />
            : <Discover onSeeMatches={() => go('matches')} />}
        </main>
      )}

      <nav className="tabbar" aria-label="Main">
        {['home', 'discover'].map((name) => (
          <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => go(name)}>
            <span className="tabicon"><TabIcon name={name} /></span>
            {name === 'home' ? 'Home' : 'Discover'}
          </button>
        ))}
      </nav>
    </div>
  );
}
