/**
 * GDPlayerCard - A complete player profile card component
 *
 * @example
 * ```tsx
 * <GDPlayerCard username="RobTop" />
 * <GDPlayerCard accountID={71} showAllIcons />
 * ```
 */

import React from 'react';
import { GDAvatar } from './GDAvatar';
import { useGDPlayer } from './useGDPlayer';
import type { FormName } from 'gavatar';

const ALL_FORMS: FormName[] = [
  'cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'
];

export interface GDPlayerCardProps {
  /** Player username */
  username?: string;
  /** Player account ID */
  accountID?: number;
  /** Show all icon forms */
  showAllIcons?: boolean;
  /** Path to icon assets */
  assetsPath?: string;
  /** Custom class name */
  className?: string;
}

export function GDPlayerCard({
  username,
  accountID,
  showAllIcons = false,
  assetsPath = '/assets',
  className,
}: GDPlayerCardProps) {
  const { player, loading, error } = useGDPlayer(username || accountID);

  if (loading) {
    return (
      <div className={className} style={styles.card}>
        <div style={styles.loading}>Loading player...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className} style={styles.card}>
        <div style={styles.error}>
          Failed to load player: {error.message}
        </div>
      </div>
    );
  }

  if (!player) return null;

  return (
    <div className={className} style={styles.card}>
      <div style={styles.header}>
        <GDAvatar
          player={player}
          form={player.getDisplayIconForm()}
          size={80}
          assetsPath={assetsPath}
        />
        <div style={styles.info}>
          <h3 style={styles.username}>{player.username}</h3>
          <div style={styles.stats}>
            <span>⭐ {player.stars.toLocaleString()}</span>
            <span>👿 {player.demons}</span>
            <span>🌙 {player.moons}</span>
          </div>
        </div>
      </div>

      {showAllIcons && (
        <div style={styles.iconsRow}>
          {ALL_FORMS.map((form) => (
            <GDAvatar
              key={form}
              player={player}
              form={form}
              size={50}
              assetsPath={assetsPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    borderRadius: '12px',
    padding: '1rem',
    color: '#fff',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  info: {
    flex: 1,
  },
  username: {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: 600,
  },
  stats: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '0.5rem',
    fontSize: '0.875rem',
    opacity: 0.8,
  },
  iconsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    opacity: 0.6,
  },
  error: {
    textAlign: 'center',
    padding: '2rem',
    color: '#ff6b6b',
  },
};

export default GDPlayerCard;
