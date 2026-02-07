/**
 * Icon - Main container class for rendering complete GD icons
 * Handles both simple icons and complex animated forms (robot/spider)
 */

import type {
  PIXINamespace,
  PIXIContainer,
  PIXIColorMatrixFilter,
  AnimationPart,
  Animation,
  SpriteMetadata,
} from '../types.js';
import { IconPart, type IconPartOptions } from './IconPart.js';
import { getGlowColor } from '../utils/colorUtils.js';
import { formNames, validNum, padZero } from '../utils/iconUtils.js';
import robotAnimations from '../data/robotAnimations.json';

const WHITE = 0xffffff;
const DEFAULT_COL1 = 0xafafaf;
const positionMultiplier = 4;

// Type the animations data - use 'unknown' first for JSON compatibility
const animationsData = robotAnimations as unknown as {
  info: Record<string, { names: string[]; tints: Record<string, number> }>;
  animations: Record<string, Record<string, Animation>>;
};

/**
 * Position an animated part (robot/spider)
 */
function positionPart(
  PIXI: PIXINamespace,
  part: AnimationPart,
  partIndex: number,
  layer: PIXIContainer,
  formName: string,
  isNew: boolean,
  isGlow = false
): void {
  layer.position.x += part.pos[0] * positionMultiplier * (isNew ? 0.5 : 1);
  layer.position.y -= part.pos[1] * positionMultiplier * (isNew ? 0.5 : 1);
  layer.scale.x = part.scale[0];
  layer.scale.y = part.scale[1];
  if (part.flipped[0]) layer.scale.x *= -1;
  if (part.flipped[1]) layer.scale.y *= -1;
  layer.angle = part.rotation;
  layer.zIndex = part.z;

  // Apply darkening filter for certain parts
  const ColorMatrixFilter =
    PIXI.ColorMatrixFilter || (PIXI.filters && PIXI.filters.ColorMatrixFilter);
  if (!isGlow && ColorMatrixFilter) {
    const tintInfo = animationsData.info[formName]?.tints || {};
    const foundTint = tintInfo[String(partIndex)];
    if (foundTint && foundTint > 0) {
      const darkenFilter = new ColorMatrixFilter() as PIXIColorMatrixFilter;
      darkenFilter.brightness(0);
      darkenFilter.alpha = (255 - foundTint) / 255;
      layer.filters = [darkenFilter];
    }
  }
}

export interface IconOptions {
  app?: { stage: PIXIContainer; view: HTMLCanvasElement; renderer: unknown };
  form?: string;
  id?: number;
  new?: boolean;
  col1?: number;
  col2?: number;
  colG?: number | null;
  colW?: number;
  colU?: number;
  glow?: boolean;
  noUFODome?: boolean;
  animation?: string;
  animationForm?: string;
  animationSpeed?: number;
}

export interface IconDependencies {
  loadedTextures?: Record<string, unknown>;
  loader?: { resources: Record<string, { texture: unknown }> } | null;
  iconCounts?: Record<string, number>;
  gameSheet?: Record<string, SpriteMetadata>;
  Ease?: { Ease: new () => EaseInstance } | null;
}

interface EaseInstance {
  add: (target: unknown, props: unknown, options: unknown) => { on: (event: string, cb: () => void) => void };
  removeAll: () => void;
}

export class Icon {
  PIXI: PIXINamespace;
  app?: IconOptions['app'];
  sprite: PIXIContainer;
  form: string;
  id: number;
  new: boolean;
  colors: Record<string, number>;
  glow: boolean;
  layers: IconPart[];
  glowLayers: (IconPart | IconLayer)[];
  complex: boolean;
  ease?: EaseInstance;
  animationSpeed: number;
  animationFrame: number;
  animationName: string;
  preCrop?: { pos: [number, number]; canvas: [number, number] };

  /**
   * Create an Icon
   */
  constructor(
    PIXI: PIXINamespace,
    data: IconOptions = {},
    options: IconDependencies = {},
    cb?: (icon: Icon) => void
  ) {
    const {
      loadedTextures = {},
      loader = null,
      iconCounts = {},
      gameSheet = {},
      Ease = null,
    } = options;

    this.PIXI = PIXI;
    this.app = data.app;
    this.sprite = new PIXI.Container() as PIXIContainer;
    this.form = data.form || 'player';
    this.id = this._validateIconID(data.id, this.form, iconCounts);
    this.new = !!data.new;
    this.colors = {
      '1': validNum(data.col1, DEFAULT_COL1),
      '2': validNum(data.col2, WHITE),
      'g': validNum(data.colG, 0) || 0,
      'w': validNum(data.colW, WHITE),
      'u': validNum(data.colU, WHITE),
    };

    this.glow = !!data.glow;
    this.layers = [];
    this.glowLayers = [];
    this.complex = ['spider', 'robot'].includes(this.form);
    this.animationSpeed = 1;
    this.animationFrame = 0;
    this.animationName = '';

    const partOptions: IconPartOptions = {
      new: this.new,
      gameSheet,
      loadedTextures,
      loader,
    };

    // Simple forms (icon, ship, ball, ufo, wave, swing, jetpack)
    if (!this.complex) {
      const extraSettings: IconPartOptions = { ...partOptions };
      if (data.noUFODome) extraSettings.noDome = true;

      const basicIcon = new IconPart(PIXI, this.form, this.id, this.colors, this.glow, extraSettings);
      this.sprite.addChild(basicIcon.sprite);
      this.layers.push(basicIcon);
      const glowLayer = basicIcon.sections.find((x) => x.colorType === 'g');
      if (glowLayer) this.glowLayers.push(glowLayer);
    }
    // Complex forms (spider + robot)
    else {
      const idlePosition = this.getAnimation(data.animation, data.animationForm).frames[0];
      idlePosition.forEach((x, y) => {
        const partData: AnimationPart = {
          ...x,
          name: animationsData.info[this.form]?.names[y] || '',
        };

        const part = new IconPart(PIXI, this.form, this.id, this.colors, false, {
          ...partOptions,
          part: partData,
          skipGlow: true,
        });
        positionPart(PIXI, partData, y, part.sprite, this.form, this.new);

        const glowPart = new IconPart(PIXI, this.form, this.id, this.colors, true, {
          ...partOptions,
          part: partData,
          onlyGlow: true,
        });
        positionPart(PIXI, partData, y, glowPart.sprite, this.form, this.new, true);
        glowPart.sprite.visible = this.glow;
        this.glowLayers.push(glowPart);

        this.layers.push(part);
        this.sprite.addChild(part.sprite);
      });

      const fullGlow = new PIXI.Container() as PIXIContainer;
      this.glowLayers.forEach((x) => fullGlow.addChild(x.sprite));
      this.sprite.addChildAt(fullGlow, 0);

      if (Ease) {
        this.ease = new Ease.Ease();
      }
      this.animationSpeed = Math.abs(Number(data.animationSpeed) || 1);
      if (data.animation) {
        this.setAnimation(data.animation, data.animationForm);
      }
    }

    if (this.new) {
      this.sprite.scale.set(2);
    }

    if (this.app) {
      this.app.stage.removeChildren();
      this.app.stage.addChild(this.sprite);
    }

    if (cb) cb(this);
  }

  /**
   * Validate icon ID against available icons
   */
  private _validateIconID(id: number | undefined, form: string, iconCounts: Record<string, number>): number {
    const maxCount = iconCounts[form] || 500;
    let realID = Math.min(maxCount, Math.abs(validNum(id, 1)));
    if (realID === 0 && !['player', 'player_ball'].includes(form)) {
      realID = 1;
    }
    return realID;
  }

  /**
   * Get all icon layers (flattened)
   */
  getAllLayers(): IconLayer[] {
    const allLayers: IconLayer[] = [];
    const layersToProcess = this.complex ? this.glowLayers : [];
    [...layersToProcess, ...this.layers].forEach((x) => {
      if ('sections' in x) {
        x.sections.forEach((s) => allLayers.push(s));
      }
    });
    return allLayers;
  }

  /**
   * Set a color for the icon
   */
  setColor(colorType: string, newColor: number, extra: { ignoreGlow?: boolean } = {}): void {
    const colorStr = String(colorType).toLowerCase();
    if (!colorType || !Object.keys(this.colors).includes(colorStr)) return;

    this.colors[colorStr] = newColor;
    const newGlow = getGlowColor(this.colors);

    this.getAllLayers().forEach((x) => {
      if (colorType !== 'g' && x.colorType === colorStr) {
        x.setColor(newColor);
      }
      if (!extra.ignoreGlow && x.colorType === 'g') {
        x.setColor(newGlow);
      }
    });

    // Auto-show glow if primary color is black
    if (!this.glow && colorStr === '1') {
      const shouldGlow = newColor === 0;
      this.glowLayers.forEach((x) => {
        if (x.sprite) x.sprite.visible = shouldGlow;
      });
    }
  }

  /**
   * Get the display name of the current form
   */
  formName(): string {
    return formNames[this.form] || this.form;
  }

  /**
   * Check if the icon is currently glowing
   */
  isGlowing(): boolean {
    const first = this.glowLayers[0];
    return first && first.sprite ? first.sprite.visible : false;
  }

  /**
   * Toggle glow effect
   */
  setGlow(toggle: boolean): void {
    this.glow = !!toggle;
    this.glowLayers.forEach((x) => {
      if (x.sprite) {
        x.sprite.visible = this.colors['1'] === 0 || this.glow;
      }
    });
  }

  /**
   * Get animation data
   */
  getAnimation(name?: string, animForm?: string): Animation {
    const animationList = animationsData.animations[animForm || this.form] || {};
    return animationList[name || 'idle'] || animationList['idle'] || { info: { duration: 50 }, frames: [[]] };
  }

  /**
   * Set the current animation
   */
  setAnimation(data: string, animForm?: string): void {
    if (!this.ease) return;

    const animData = this.getAnimation(data, animForm) || this.getAnimation('idle');
    this.ease.removeAll();
    this.animationFrame = 0;
    this.animationName = data;
    this.runAnimation(animData, data);
  }

  /**
   * Run animation frame
   */
  runAnimation(animData: Animation, animName: string, duration?: number): void {
    if (!this.ease) return;

    const frame = animData.frames[this.animationFrame];
    if (!frame) return;

    frame.forEach((newPart, index) => {
      const section = this.layers[index];
      const glowSection = this.glowLayers[index];
      const truePosMultiplier = this.new ? positionMultiplier * 0.5 : positionMultiplier;
      if (!section) return;

      // GD is weird with negative rotations
      let realRot = newPart.rotation;
      if (realRot < -180) realRot += 360;

      const movementData = {
        x: newPart.pos[0] * truePosMultiplier,
        y: newPart.pos[1] * truePosMultiplier * -1,
        scaleX: newPart.scale[0],
        scaleY: newPart.scale[1],
        rotation: realRot * (Math.PI / 180),
      };
      if (newPart.flipped[0]) movementData.scaleX *= -1;
      if (newPart.flipped[1]) movementData.scaleY *= -1;

      const bothSections = [section, glowSection].filter(Boolean);
      bothSections.forEach((x, y) => {
        if (!x || !this.ease) return;
        const easing = this.ease.add(x.sprite, movementData, {
          duration: duration || 1,
          ease: 'linear',
        });
        const continueAfterEase =
          animData.frames.length > 1 && y === 0 && index === 0 && animName === this.animationName;
        if (continueAfterEase) {
          easing.on('complete', () => {
            this.animationFrame++;
            if (this.animationFrame >= animData.frames.length) {
              if (animData.info.loop) this.animationFrame = 0;
            }
            if (this.animationFrame < animData.frames.length) {
              this.runAnimation(
                animData,
                animName,
                !duration ? 1 : animData.info.duration / (this.animationSpeed || 1)
              );
            }
          });
        }
      });
    });
  }

  /**
   * Export icon as data URL
   */
  toDataURL(dataType = 'image/png'): string | null {
    if (!this.app) return null;
    (this.app.renderer as { render: (stage: unknown) => void }).render(this.app.stage);
    return this.app.view.toDataURL(dataType);
  }
}

// Import IconLayer for type reference
import { IconLayer } from './IconLayer.js';

export default Icon;
