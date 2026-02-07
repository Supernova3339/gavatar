---
title: React Integration
group: Examples
---

# React Integration

Example React hooks and components for using Gavatar in a React app.

## useGDPlayer Hook

A hook for fetching player data with loading and error states.

```tsx
import { useState, useEffect, useCallback } from 'react';
import { GDClient, Player } from 'gavatar';

const client = new GDClient();

export function useGDPlayer(identifier: string | number | null) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
    if (!identifier) return;
    setLoading(true);
    setError(null);
    try {
      const p = await client.getPlayer(identifier);
      setPlayer(p);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, [identifier]);

  useEffect(() => { fetch(); }, [fetch]);

  return { player, loading, error, refetch: fetch };
}
```

### Usage

```tsx
function PlayerProfile({ username }: { username: string }) {
  const { player, loading, error, refetch } = useGDPlayer(username);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!player) return null;

  return (
    <div>
      <h2>{player.username}</h2>
      <p>Stars: {player.stars.toLocaleString()}</p>
      <p>Demons: {player.demons}</p>
      <p>Diamonds: {player.diamonds.toLocaleString()}</p>
      <button onClick={refetch}>Refresh</button>
    </div>
  );
}
```

## GDIcon Component

Renders a single GD icon to a canvas element.

```tsx
import { useRef, useEffect, useState } from 'react';
import { renderIcon, type RenderOptions, type IconRendererOptions, type PIXINamespace } from 'gavatar';
import * as PIXI from 'pixi.js';

interface GDIconProps extends RenderOptions {
  assetsPath?: string;
  className?: string;
}

export function GDIcon({ form, iconID, col1, col2, glow, glowColor, size = 100, assetsPath = '/assets', className }: GDIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false);

    renderIcon(PIXI as unknown as PIXINamespace, { form, iconID, col1, col2, glow, glowColor, size }, { assetsPath })
      .then((canvas) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(canvas);
      })
      .catch(() => { if (!cancelled) setError(true); });

    return () => { cancelled = true; };
  }, [form, iconID, col1, col2, glow, glowColor, size, assetsPath]);

  if (error) return <div style={{ width: size, height: size, background: '#333', borderRadius: 8 }} />;
  return <div ref={containerRef} className={className} />;
}
```

### Usage

```tsx
// Static icon
<GDIcon form="cube" iconID={5} col1={0} col2={3} glow size={100} />

// Ship with custom hex colors
<GDIcon form="ship" iconID={10} col1="#ff0000" col2="#ffffff" size={80} />
```

## GDPlayerCard Component

A full player card that fetches data and renders all icons.

```tsx
import { useGDPlayer } from './useGDPlayer';
import { GDIcon } from './GDIcon';
import type { FormName } from 'gavatar';

const ALL_FORMS: FormName[] = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'];

interface PlayerCardProps {
  username?: string;
  accountID?: number;
  forms?: FormName[];
  iconSize?: number;
  assetsPath?: string;
}

export function GDPlayerCard({ username, accountID, forms = ALL_FORMS, iconSize = 80, assetsPath = '/assets' }: PlayerCardProps) {
  const { player, loading, error } = useGDPlayer(username ?? accountID ?? null);

  if (loading) return <div>Loading player...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!player) return null;

  return (
    <div style={{ padding: '1rem', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
      <h3 style={{ margin: '0 0 0.5rem' }}>{player.username}</h3>
      <p style={{ fontSize: '0.85rem', opacity: 0.6, margin: '0 0 1rem' }}>
        {player.stars.toLocaleString()} stars &middot; {player.demons} demons
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {forms.map((form) => (
          <div key={form} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <GDIcon
              form={form}
              iconID={player.getIcon(form)}
              col1={player.col1}
              col2={player.col2}
              glow={player.glow}
              glowColor={player.col3}
              size={iconSize}
              assetsPath={assetsPath}
            />
            <span style={{ fontSize: '0.7rem', opacity: 0.5, textTransform: 'capitalize' }}>{form}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Usage

```tsx
// All 9 icons
<GDPlayerCard username="RobTop" />

// Specific forms only
<GDPlayerCard username="RobTop" forms={['cube', 'ship', 'robot']} iconSize={100} />

// By account ID
<GDPlayerCard accountID={71} />
```

## Full App Example

```tsx
import { useState } from 'react';
import { GDPlayerCard } from './GDPlayerCard';

export default function App() {
  const [username, setUsername] = useState('RobTop');
  const [search, setSearch] = useState('RobTop');

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'system-ui' }}>
      <h1>Gavatar React Demo</h1>
      <form onSubmit={(e) => { e.preventDefault(); setSearch(username); }} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="GD username..."
          style={{ flex: 1, padding: '0.5rem', borderRadius: 6, border: '1px solid #333' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', borderRadius: 6, background: '#7dff00', border: 'none', fontWeight: 700 }}>
          Search
        </button>
      </form>
      <GDPlayerCard username={search} />
    </div>
  );
}
```
