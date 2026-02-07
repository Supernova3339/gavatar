/**
 * gavatar - Geometry Dash Avatar Provider
 *
 * A complete solution for fetching player profiles, rendering icons,
 * and generating avatars for Geometry Dash players.
 *
 * @example
 * ```typescript
 * import { GDClient, IconRenderer, getAvatar } from 'gavatar';
 * import * as PIXI from 'pixi.js';
 *
 * // Quick avatar lookup
 * const avatar = await getAvatar('RobTop');
 *
 * // Render an icon
 * const renderer = new IconRenderer(PIXI, { assetsPath: '/assets' });
 * const canvas = await renderer.render({
 *   form: 'cube',
 *   iconID: avatar.iconID,
 *   col1: avatar.col1,
 *   col2: avatar.col2,
 *   glow: avatar.glow
 * });
 * ```
 */

// ============================================================================
// Type Exports
// ============================================================================

export type {
  // Color types
  RGB,
  ColorInfo,
  ColorValue,

  // Form types
  FormName,
  InternalFormName,
  FormMetadata,

  // Rendering types
  RenderOptions,
  RenderMultipleOptions,
  MultiIconResult,
  SpriteMetadata,
  IconRendererOptions,

  // Avatar types
  Avatar,
  AvatarSet,
  GetAvatarOptions,

  // Player types
  PlayerData,
  PlayerIcons,

  // Client types
  GDClientOptions,

  // Animation types
  AnimationPart,
  AnimationInfo,
  Animation,

  // PIXI types
  PIXINamespace,
} from './types.js';

// ============================================================================
// Client Exports (Avatar Provider)
// ============================================================================

export {
  GDClient,
  Player,
  getPlayer,
  getAvatar,
  getAllAvatars,
} from './client.js';

// ============================================================================
// Renderer Exports
// ============================================================================

export {
  IconRenderer,
  Icon,
  IconPart,
  IconLayer,
} from './renderer/index.js';

// ============================================================================
// Color Utilities
// ============================================================================

export {
  // Conversion functions
  rgbToDecimal,
  decimalToRGB,
  hexToDecimal,
  decimalToHex,

  // GD color index utilities
  getColorRGB,
  colorIndexToHex,
  colorIndexToDecimal,

  // Parsing
  parseIconColor,

  // Glow calculation
  getGlowColor,

  // All colors
  getAllColors,
  getColorCount,

  // Raw data
  colors,
} from './utils/colorUtils.js';

// ============================================================================
// Icon Utilities
// ============================================================================

export {
  // Form utilities
  parseIconForm,
  getFormMetadata,
  getFormDisplayName,
  internalToFormName,
  isComplexForm,
  getAllForms,
  ALL_FORMS,

  // Icon utilities
  validateIconID,
  getIconCount,
  padZero,
  validNum,

  // Sprite utilities
  spriteExists,
  getSpriteMetadata,
  buildSpritePath,

  // Constants
  formNames,
  colorNames,
  yOffsets,

  // Raw data
  forms,
  iconCounts,
  gameSheet,
} from './utils/iconUtils.js';

// ============================================================================
// Data Exports
// ============================================================================

import colorsData from './data/colors.json';
import formsData from './data/forms.json';
import gameSheetData from './data/gameSheet.json';
import iconCountsData from './data/iconCounts.json';
import robotAnimationsData from './data/robotAnimations.json';

export const data = {
  colors: colorsData,
  forms: formsData,
  gameSheet: gameSheetData,
  iconCounts: iconCountsData,
  robotAnimations: robotAnimationsData,
};

// ============================================================================
// High-Level API
// ============================================================================

import type { RenderOptions, FormName, PIXINamespace, MultiIconResult } from './types.js';
import { IconRenderer } from './renderer/index.js';
import { GDClient, Player } from './client.js';

/**
 * Render a single icon (convenience function)
 *
 * @example
 * ```typescript
 * import * as PIXI from 'pixi.js';
 * import { renderIcon } from 'gavatar';
 *
 * const canvas = await renderIcon(PIXI, {
 *   form: 'cube',
 *   iconID: 1,
 *   col1: 0,
 *   col2: 3
 * }, { assetsPath: '/assets' });
 * ```
 */
export async function renderIcon(
  PIXI: PIXINamespace,
  options: RenderOptions,
  rendererOptions?: { assetsPath?: string; defaultSize?: number }
): Promise<HTMLCanvasElement> {
  const renderer = new IconRenderer(PIXI, rendererOptions);
  return renderer.render(options);
}

/**
 * Render multiple icons at once (convenience function)
 *
 * @example
 * ```typescript
 * import * as PIXI from 'pixi.js';
 * import { renderMultipleIcons } from 'gavatar';
 *
 * const result = await renderMultipleIcons(PIXI, {
 *   forms: ['cube', 'ship', 'ball'],
 *   col1: 0,
 *   col2: 3
 * }, { assetsPath: '/assets' });
 *
 * result.icons.cube; // HTMLCanvasElement
 * result.dataURLs.ship; // data:image/png;base64,...
 * ```
 */
export async function renderMultipleIcons(
  PIXI: PIXINamespace,
  options: {
    forms?: FormName[];
    iconIDs?: Partial<Record<FormName, number>>;
    col1?: number | string;
    col2?: number | string;
    glow?: boolean;
    glowColor?: number | string;
    size?: number;
  },
  rendererOptions?: { assetsPath?: string; defaultSize?: number }
): Promise<MultiIconResult> {
  const renderer = new IconRenderer(PIXI, rendererOptions);
  return renderer.renderMultiple(options);
}

/**
 * Render all icons for a player (convenience function)
 *
 * @example
 * ```typescript
 * import * as PIXI from 'pixi.js';
 * import { renderPlayerIcons } from 'gavatar';
 *
 * const result = await renderPlayerIcons(PIXI, 'RobTop', {
 *   assetsPath: '/assets',
 *   size: 200
 * });
 *
 * result.icons.cube; // RobTop's cube icon as canvas
 * ```
 */
export async function renderPlayerIcons(
  PIXI: PIXINamespace,
  player: string | number | Player,
  options?: {
    assetsPath?: string;
    size?: number;
    forms?: FormName[];
  }
): Promise<MultiIconResult> {
  const renderer = new IconRenderer(PIXI, {
    assetsPath: options?.assetsPath,
    defaultSize: options?.size,
  });

  let playerData: Player;
  if (player instanceof Player) {
    playerData = player;
  } else {
    const client = new GDClient();
    playerData = await client.getPlayer(player);
  }

  return renderer.renderAvatarSet(playerData.getRenderData(), {
    size: options?.size,
    forms: options?.forms,
  });
}

/**
 * Get icon as data URL (convenience function)
 *
 * @example
 * ```typescript
 * import * as PIXI from 'pixi.js';
 * import { getIconDataURL } from 'gavatar';
 *
 * const dataURL = await getIconDataURL(PIXI, {
 *   form: 'cube',
 *   iconID: 1,
 *   col1: 0,
 *   col2: 3
 * }, { assetsPath: '/assets' });
 *
 * img.src = dataURL;
 * ```
 */
export async function getIconDataURL(
  PIXI: PIXINamespace,
  options: RenderOptions,
  rendererOptions?: { assetsPath?: string; defaultSize?: number }
): Promise<string> {
  const renderer = new IconRenderer(PIXI, rendererOptions);
  return renderer.toDataURL(options);
}

/**
 * Get icon as Blob (convenience function)
 *
 * @example
 * ```typescript
 * import * as PIXI from 'pixi.js';
 * import { getIconBlob } from 'gavatar';
 *
 * const blob = await getIconBlob(PIXI, {
 *   form: 'cube',
 *   iconID: 1
 * }, { assetsPath: '/assets' });
 *
 * const url = URL.createObjectURL(blob);
 * ```
 */
export async function getIconBlob(
  PIXI: PIXINamespace,
  options: RenderOptions,
  rendererOptions?: { assetsPath?: string; defaultSize?: number }
): Promise<Blob> {
  const renderer = new IconRenderer(PIXI, rendererOptions);
  return renderer.toBlob(options);
}
