/**
 * useGDPlayer - React hook for fetching GD player data
 *
 * @example
 * ```tsx
 * function PlayerProfile({ username }) {
 *   const { player, loading, error } = useGDPlayer(username);
 *
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   if (!player) return null;
 *
 *   return (
 *     <div>
 *       <h1>{player.username}</h1>
 *       <p>Stars: {player.stars}</p>
 *     </div>
 *   );
 * }
 * ```
 */

import { useState, useEffect, useCallback } from 'react';
import type { Player, GDClientOptions } from 'gavatar';

export interface UseGDPlayerOptions extends GDClientOptions {
  /** Skip fetching (for conditional fetching) */
  skip?: boolean;
}

export interface UseGDPlayerResult {
  /** Player data (null while loading or on error) */
  player: Player | null;
  /** Loading state */
  loading: boolean;
  /** Error if fetch failed */
  error: Error | null;
  /** Manually refetch player data */
  refetch: () => Promise<void>;
}

export function useGDPlayer(
  usernameOrId: string | number | undefined,
  options: UseGDPlayerOptions = {}
): UseGDPlayerResult {
  const { skip = false, ...clientOptions } = options;
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(!skip && !!usernameOrId);
  const [error, setError] = useState<Error | null>(null);

  const fetchPlayer = useCallback(async () => {
    if (!usernameOrId || skip) {
      setPlayer(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { GDClient } = await import('gavatar');
      const client = new GDClient(clientOptions);
      const fetchedPlayer = await client.getPlayer(usernameOrId);

      setPlayer(fetchedPlayer);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setPlayer(null);
    } finally {
      setLoading(false);
    }
  }, [usernameOrId, skip, JSON.stringify(clientOptions)]);

  useEffect(() => {
    fetchPlayer();
  }, [fetchPlayer]);

  return { player, loading, error, refetch: fetchPlayer };
}

export default useGDPlayer;
