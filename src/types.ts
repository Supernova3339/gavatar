/**
 * Core type definitions for gd-icons
 */

// ============================================================================
// Color Types
// ============================================================================

/** RGB color representation */
export interface RGB {
  r: number;
  g: number;
  b: number;
}

/** Full color information including all formats */
export interface ColorInfo extends RGB {
  index: number;
  hex: string;
  decimal: number;
}

/** Accepted color input formats */
export type ColorValue = number | string | RGB;

// ============================================================================
// Icon Form Types
// ============================================================================

/** User-friendly form names */
export type FormName =
  | 'cube' | 'icon'
  | 'ship'
  | 'ball'
  | 'ufo'
  | 'wave'
  | 'robot'
  | 'spider'
  | 'swing'
  | 'jetpack';

/** Internal form names used by GD */
export type InternalFormName =
  | 'player'
  | 'ship'
  | 'player_ball'
  | 'bird'
  | 'dart'
  | 'robot'
  | 'spider'
  | 'swing'
  | 'jetpack';

/** Form metadata */
export interface FormMetadata {
  form: InternalFormName;
  name: string;
  index: number;
  spicy?: boolean; // true for animated forms (robot, spider)
}

// ============================================================================
// Icon Rendering Types
// ============================================================================

/** Options for rendering a single icon */
export interface RenderOptions {
  /** Icon form (cube, ship, ball, ufo, wave, robot, spider, swing, jetpack) */
  form?: FormName | InternalFormName;
  /** Icon ID (1 to max for form) */
  iconID?: number;
  /** Primary color (GD index 0-106, hex string, or decimal) */
  col1?: ColorValue;
  /** Secondary color */
  col2?: ColorValue;
  /** Enable glow effect */
  glow?: boolean;
  /**
   * Custom glow color (2.2+ feature)
   * If not specified, defaults to col2 (or col1 if col2 is black)
   */
  glowColor?: ColorValue;
  /** Canvas size in pixels */
  size?: number;
}

/** Options for rendering multiple icons */
export interface RenderMultipleOptions extends Omit<RenderOptions, 'form' | 'iconID'> {
  /** Array of forms to render */
  forms?: FormName[];
  /** Icon IDs per form (keyed by form name) */
  iconIDs?: Partial<Record<FormName, number>>;
}

/** Result of rendering multiple icons */
export interface MultiIconResult {
  /** Rendered icons keyed by form name */
  icons: Partial<Record<FormName, HTMLCanvasElement>>;
  /** Data URLs keyed by form name */
  dataURLs: Partial<Record<FormName, string>>;
}

/** Sprite metadata from gameSheet */
export interface SpriteMetadata {
  spriteOffset: [number, number];
  spriteSize: [number, number];
  spriteSourceSize?: [number, number];
  textureRotated?: boolean;
}

// ============================================================================
// Avatar Types
// ============================================================================

/** Avatar data for a single form */
export interface Avatar {
  form: FormName;
  iconID: number;
  col1: number;
  col2: number;
  /** Glow color (separate from col1/col2 in 2.2+) */
  glowColor?: number;
  glow: boolean;
  col1RGB: RGB;
  col2RGB: RGB;
  glowColorRGB?: RGB;
}

/** Complete avatar set for a player */
export interface AvatarSet {
  username: string;
  accountID: number;
  playerID: number;
  col1: number;
  col2: number;
  /** Glow color (separate from col1/col2 in 2.2+) */
  glowColor?: number;
  col1RGB: RGB;
  col2RGB: RGB;
  glowColorRGB?: RGB;
  glow: boolean;
  displayIcon: FormName;
  avatars: Record<FormName, Avatar>;
}

/** Options for getting avatars */
export interface GetAvatarOptions {
  /** Specific form to get (optional, returns all if not specified) */
  form?: FormName;
  /** Include RGB color values */
  includeRGB?: boolean;
}

// ============================================================================
// Player Types
// ============================================================================

/** Raw player data from GD servers */
export interface PlayerData {
  username: string;
  playerID: number;
  accountID: number;
  stars: number;
  moons: number;
  demons: number;
  diamonds: number;
  coins: number;
  userCoins: number;
  cp: number;
  rank: number;
  icon: number;
  ship: number;
  ball: number;
  ufo: number;
  wave: number;
  robot: number;
  spider: number;
  swing: number;
  jetpack: number;
  trail: number;
  deathEffect: number;
  col1: number;
  col2: number;
  col3: number;
  glow: boolean;
  displayIcon: number;
}

/** Player icon set (all form IDs) */
export interface PlayerIcons {
  cube: number;
  ship: number;
  ball: number;
  ufo: number;
  wave: number;
  robot: number;
  spider: number;
  swing: number;
  jetpack: number;
}

// ============================================================================
// Client Types
// ============================================================================

/** Options for GDClient */
export interface GDClientOptions {
  /** GD server endpoint (for GDPS support) */
  endpoint?: string;
  /** Enable profile caching */
  cache?: boolean;
  /** Cache TTL in milliseconds */
  cacheTTL?: number;
}

/** Options for IconRenderer */
export interface IconRendererOptions {
  /** Path to icon assets */
  assetsPath?: string;
  /** Default render size */
  defaultSize?: number;
}

// ============================================================================
// Animation Types
// ============================================================================

/** Animation part data for robot/spider */
export interface AnimationPart {
  part: number;
  pos: [number, number];
  scale: [number, number];
  rotation: number;
  flipped: [boolean, boolean];
  z: number;
  name?: string;
}

/** Animation info */
export interface AnimationInfo {
  duration: number;
  loop?: boolean;
  single?: boolean;
}

/** Complete animation data */
export interface Animation {
  info: AnimationInfo;
  frames: AnimationPart[][];
}

// ============================================================================
// PIXI Types (minimal for compatibility)
// ============================================================================

/** Minimal PIXI namespace interface for type safety */
export interface PIXINamespace {
  Application: new (options?: Record<string, unknown>) => PIXIApplication;
  Container: new () => PIXIContainer;
  Sprite: new (texture?: unknown) => PIXISprite;
  Texture: {
    from: (source: unknown) => PIXITexture;
    EMPTY: PIXITexture;
    new (baseTexture: unknown, frame?: unknown): PIXITexture;
  };
  Rectangle: new (x: number, y: number, width: number, height: number) => PIXIRectangle;
  ColorMatrixFilter?: new () => PIXIColorMatrixFilter;
  filters?: {
    ColorMatrixFilter: new () => PIXIColorMatrixFilter;
  };
  groupD8?: {
    S: number;
  };
}

export interface PIXIApplication {
  stage: PIXIContainer;
  view: HTMLCanvasElement;
  renderer: {
    render: (stage: PIXIContainer) => void;
    resize: (width: number, height: number) => void;
    width: number;
    height: number;
    plugins?: {
      extract?: {
        pixels: (target: unknown) => Uint8Array;
      };
    };
  };
}

export interface PIXIContainer {
  addChild: (child: unknown) => void;
  addChildAt: (child: unknown, index: number) => void;
  removeChildren: () => void;
  position: { x: number; y: number; set: (x: number, y: number) => void };
  scale: { x: number; y: number; set: (x: number, y?: number) => void };
  angle: number;
  zIndex: number;
  visible: boolean;
  width: number;
  height: number;
  sortChildren?: () => void;
  filters?: unknown[];
  getBounds?: () => { x: number; y: number; width: number; height: number };
}

export interface PIXISprite extends PIXIContainer {
  tint: number;
  anchor: { set: (x: number, y?: number) => void };
  texture: PIXITexture;
}

export interface PIXITexture {
  baseTexture?: unknown;
  source?: unknown;
  destroy?: (destroyBase?: boolean) => void;
}

export interface PIXIRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PIXIColorMatrixFilter {
  brightness: (value: number) => void;
  alpha: number;
}
