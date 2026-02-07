/**
 * GDAvatar - React component for rendering Geometry Dash avatars
 *
 * @example
 * ```tsx
 * <GDAvatar username="RobTop" form="cube" size={100} />
 * <GDAvatar iconID={5} col1={0} col2={3} glow />
 * ```
 */

import React, { useEffect, useRef, useState } from 'react';
import type { FormName, Player } from 'gavatar';

export interface GDAvatarProps {
  /** Player username - fetches icon data automatically */
  username?: string;
  /** Player account ID - alternative to username */
  accountID?: number;
  /** Pre-fetched Player object */
  player?: Player;
  /** Icon form to display */
  form?: FormName;
  /** Icon ID (if not using username/player) */
  iconID?: number;
  /** Primary color (index 0-106, hex, or decimal) */
  col1?: number | string;
  /** Secondary color */
  col2?: number | string;
  /** Glow color (2.2+) */
  glowColor?: number | string;
  /** Enable glow effect */
  glow?: boolean;
  /** Size in pixels */
  size?: number;
  /** Path to icon assets */
  assetsPath?: string;
  /** CSS class name */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
  /** Loading placeholder */
  loading?: React.ReactNode;
  /** Error fallback */
  fallback?: React.ReactNode;
  /** Callback when loaded */
  onLoad?: () => void;
  /** Callback on error */
  onError?: (error: Error) => void;
}

export function GDAvatar({
  username,
  accountID,
  player: playerProp,
  form = 'cube',
  iconID,
  col1 = 0,
  col2 = 3,
  glowColor,
  glow = false,
  size = 100,
  assetsPath = '/assets',
  className,
  style,
  loading: loadingElement,
  fallback,
  onLoad,
  onError,
}: GDAvatarProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    async function render() {
      try {
        setIsLoading(true);
        setError(null);

        // Dynamic imports to avoid SSR issues
        const [{ GDClient, IconRenderer }, PIXI] = await Promise.all([
          import('gavatar'),
          import('pixi.js'),
        ]);

        if (!mounted) return;

        let player = playerProp;
        let renderIconID = iconID;
        let renderCol1 = col1;
        let renderCol2 = col2;
        let renderGlow = glow;
        let renderGlowColor = glowColor;

        // Fetch player data if username or accountID provided
        if ((username || accountID) && !player) {
          const client = new GDClient();
          player = await client.getPlayer(username || accountID!);
        }

        // Use player data if available
        if (player) {
          const avatar = player.getAvatar(form);
          renderIconID = avatar.iconID;
          renderCol1 = avatar.col1;
          renderCol2 = avatar.col2;
          renderGlow = avatar.glow;
          renderGlowColor = avatar.glowColor;
        }

        if (!mounted) return;

        const renderer = new IconRenderer(PIXI, { assetsPath, defaultSize: size });

        const canvas = await renderer.render({
          form,
          iconID: renderIconID || 1,
          col1: renderCol1,
          col2: renderCol2,
          glowColor: renderGlowColor,
          glow: renderGlow,
          size,
        });

        if (!mounted || !canvasRef.current) return;

        // Clear and append new canvas
        canvasRef.current.innerHTML = '';
        canvasRef.current.appendChild(canvas);

        setIsLoading(false);
        onLoad?.();

      } catch (err) {
        if (!mounted) return;
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setIsLoading(false);
        onError?.(error);
      }
    }

    render();

    return () => {
      mounted = false;
    };
  }, [
    username,
    accountID,
    playerProp,
    form,
    iconID,
    col1,
    col2,
    glowColor,
    glow,
    size,
    assetsPath,
  ]);

  if (error && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      ref={canvasRef}
      className={className}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {isLoading && (loadingElement || <DefaultLoading size={size} />)}
    </div>
  );
}

function DefaultLoading({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size * 0.5,
        height: size * 0.5,
        borderRadius: '50%',
        border: '3px solid rgba(125, 255, 0, 0.3)',
        borderTopColor: '#7dff00',
        animation: 'gd-avatar-spin 0.8s linear infinite',
      }}
    />
  );
}

// Add keyframes to document
if (typeof document !== 'undefined') {
  const styleId = 'gd-avatar-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes gd-avatar-spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }
}

export default GDAvatar;
