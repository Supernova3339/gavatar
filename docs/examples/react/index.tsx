/**
 * React Example - Gavatar Demo App
 *
 * This example shows how to use Gavatar with React.
 * Run with: npx vite
 */

import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GDAvatar } from './GDAvatar';
import { GDPlayerCard } from './GDPlayerCard';
import { useGDPlayer } from './useGDPlayer';

// Assets path - adjust based on your setup
const ASSETS_PATH = '/assets';

function App() {
  const [username, setUsername] = useState('RobTop');
  const [searchValue, setSearchValue] = useState('RobTop');

  return (
    <div style={styles.app}>
      <h1 style={styles.title}>Gavatar React Demo</h1>

      <section style={styles.section}>
        <h2>Player Search</h2>
        <div style={styles.searchBox}>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setUsername(searchValue)}
            placeholder="Enter username..."
            style={styles.input}
          />
          <button
            onClick={() => setUsername(searchValue)}
            style={styles.button}
          >
            Search
          </button>
        </div>

        <GDPlayerCard
          username={username}
          showAllIcons
          assetsPath={ASSETS_PATH}
        />
      </section>

      <section style={styles.section}>
        <h2>Single Avatar</h2>
        <p style={styles.description}>
          Use &lt;GDAvatar&gt; to display a single icon:
        </p>
        <div style={styles.avatarRow}>
          <GDAvatar
            username={username}
            form="cube"
            size={100}
            assetsPath={ASSETS_PATH}
          />
          <GDAvatar
            username={username}
            form="ship"
            size={100}
            assetsPath={ASSETS_PATH}
          />
          <GDAvatar
            username={username}
            form="robot"
            size={100}
            assetsPath={ASSETS_PATH}
          />
        </div>
      </section>

      <section style={styles.section}>
        <h2>Static Icons</h2>
        <p style={styles.description}>
          Render icons without fetching player data:
        </p>
        <div style={styles.avatarRow}>
          <GDAvatar
            form="cube"
            iconID={1}
            col1={0}
            col2={3}
            glow
            size={80}
            assetsPath={ASSETS_PATH}
          />
          <GDAvatar
            form="cube"
            iconID={5}
            col1={9}
            col2={12}
            size={80}
            assetsPath={ASSETS_PATH}
          />
          <GDAvatar
            form="cube"
            iconID={10}
            col1={5}
            col2={11}
            glow
            size={80}
            assetsPath={ASSETS_PATH}
          />
        </div>
      </section>

      <section style={styles.section}>
        <h2>useGDPlayer Hook</h2>
        <PlayerHookDemo username={username} />
      </section>
    </div>
  );
}

function PlayerHookDemo({ username }: { username: string }) {
  const { player, loading, error } = useGDPlayer(username);

  if (loading) return <p>Loading player data...</p>;
  if (error) return <p style={{ color: '#ff6b6b' }}>Error: {error.message}</p>;
  if (!player) return null;

  return (
    <div style={styles.hookDemo}>
      <pre style={styles.code}>
{`const { player } = useGDPlayer('${username}');

// player.username: ${player.username}
// player.stars: ${player.stars}
// player.demons: ${player.demons}
// player.getIcon('cube'): ${player.getIcon('cube')}
// player.col1: ${player.col1} (${player.col1RGB.r}, ${player.col1RGB.g}, ${player.col1RGB.b})
// player.col2: ${player.col2} (${player.col2RGB.r}, ${player.col2RGB.g}, ${player.col2RGB.b})`}
      </pre>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#fff',
    background: '#0a0a1a',
    minHeight: '100vh',
  },
  title: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  section: {
    marginBottom: '2rem',
    padding: '1.5rem',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
  },
  description: {
    opacity: 0.7,
    marginBottom: '1rem',
  },
  searchBox: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  input: {
    flex: 1,
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.1)',
    color: '#fff',
    fontSize: '1rem',
  },
  button: {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    background: '#7dff00',
    color: '#000',
    fontWeight: 600,
    cursor: 'pointer',
  },
  avatarRow: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  hookDemo: {
    marginTop: '1rem',
  },
  code: {
    background: 'rgba(0, 0, 0, 0.3)',
    padding: '1rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    overflow: 'auto',
  },
};

// Mount the app
const container = document.getElementById('root');
if (container) {
  createRoot(container).render(<App />);
}

export { GDAvatar, GDPlayerCard, useGDPlayer };
