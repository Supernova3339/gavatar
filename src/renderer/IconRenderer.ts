/**
 * IconRenderer - High-level API for rendering GD icons
 * Handles texture loading from bundled assets and icon rendering
 * Supports both individual PNGs and plist spritesheet extraction
 */

import type {
  PIXINamespace,
  PIXITexture,
  RenderOptions,
  FormName,
  SpriteMetadata,
  IconRendererOptions,
  MultiIconResult,
} from '../types.js';
import { Icon } from './Icon.js';
import { parseIconColor } from '../utils/colorUtils.js';
import { parseIconForm, padZero, ALL_FORMS } from '../utils/iconUtils.js';
import gameSheet from '../data/gameSheet.json';
import iconCounts from '../data/iconCounts.json';

// Type the imported data - use looser types for JSON arrays
const gameSheetData = gameSheet as unknown as Record<string, SpriteMetadata>;
const iconCountsData = iconCounts as Record<string, number>;

export class IconRenderer {
  PIXI: PIXINamespace;
  assetsPath: string;
  defaultSize: number;
  textureCache: Record<string, PIXITexture>;
  loadingPromises: Record<string, Promise<unknown>>;
  plistCache: Record<string, unknown>;
  private _newIconsLoaded: Set<string>;

  constructor(PIXI: PIXINamespace, options: IconRendererOptions = {}) {
    this.PIXI = PIXI;
    this.assetsPath = options.assetsPath || '/assets';
    this.defaultSize = options.defaultSize || 300;
    this.textureCache = {};
    this.loadingPromises = {};
    this.plistCache = {};
    this._newIconsLoaded = new Set();
  }

  /**
   * Get maximum icon ID for a form
   */
  getMaxIconID(form: string): number {
    const internalForm = parseIconForm(form);
    return iconCountsData[internalForm] || 1;
  }

  /**
   * Validate icon ID
   */
  validateIconID(id: number | undefined, form: string): number {
    const internalForm = parseIconForm(form);
    const maxID = iconCountsData[internalForm] || 1;
    let realID = Math.min(maxID, Math.max(0, Math.abs(parseInt(String(id), 10) || 1)));
    if (realID === 0 && !['player', 'player_ball'].includes(internalForm)) {
      realID = 1;
    }
    return realID;
  }

  /**
   * Load textures for an icon
   * First tries individual PNGs, then falls back to plist spritesheet
   */
  async loadTextures(form: string, id: number): Promise<void> {
    const internalForm = parseIconForm(form);
    const validID = this.validateIconID(id, internalForm);
    const iconStr = `${internalForm}_${padZero(validID)}`;
    const cacheKey = iconStr;

    if (cacheKey in this.loadingPromises) {
      await this.loadingPromises[cacheKey];
      return;
    }

    // Find all textures needed for this icon from gameSheet
    const texturesToLoad = Object.keys(gameSheetData).filter((x) => x.startsWith(iconStr + '_'));

    if (texturesToLoad.length === 0) {
      // No entries in gameSheet - try loading from plist
      this.loadingPromises[cacheKey] = this._loadFromPlist(iconStr);
      await this.loadingPromises[cacheKey];
      return;
    }

    // Try loading individual PNGs first
    this.loadingPromises[cacheKey] = this._loadIndividualTextures(texturesToLoad, iconStr);
    await this.loadingPromises[cacheKey];
  }

  /**
   * Load individual PNG files
   */
  private async _loadIndividualTextures(texturesToLoad: string[], iconStr: string): Promise<void> {
    const results = await Promise.all(
      texturesToLoad.map((textureName) => this._loadIndividualTexture(textureName))
    );

    // Check if any textures failed to load (got EMPTY texture)
    const allEmpty = results.every((t) => t === this.PIXI.Texture.EMPTY);
    if (allEmpty && texturesToLoad.length > 0) {
      // Fall back to plist loading
      await this._loadFromPlist(iconStr);
    }
  }

  /**
   * Load a single texture as individual PNG file
   */
  private async _loadIndividualTexture(textureName: string): Promise<PIXITexture> {
    if (this.textureCache[textureName]) {
      return this.textureCache[textureName];
    }

    const url = `${this.assetsPath.replace(/\/$/, '')}/icons/${textureName}`;

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const texture = this.PIXI.Texture.from(img);
        this.textureCache[textureName] = texture;
        resolve(texture);
      };
      img.onerror = () => {
        this.textureCache[textureName] = this.PIXI.Texture.EMPTY;
        resolve(this.PIXI.Texture.EMPTY);
      };
      img.src = url;
    });
  }

  /**
   * Load textures from plist spritesheet (for new 2.2 icons)
   */
  private async _loadFromPlist(iconStr: string): Promise<void> {
    const plistUrl = `${this.assetsPath.replace(/\/$/, '')}/icons/${iconStr}-hd.plist`;
    const pngUrl = `${this.assetsPath.replace(/\/$/, '')}/icons/${iconStr}-hd.png`;

    try {
      const response = await fetch(plistUrl);
      if (!response.ok) {
        console.warn(`Failed to load HD plist: ${plistUrl}`);
        return;
      }

      const plistText = await response.text();
      const frameData = this._parsePlist(plistText);

      // Load the HD spritesheet image
      const sheetTexture = await new Promise<PIXITexture>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const texture = this.PIXI.Texture.from(img);
          resolve(texture);
        };
        img.onerror = () => reject(new Error(`Failed to load spritesheet: ${pngUrl}`));
        img.src = pngUrl;
      });

      // Extract individual textures from HD spritesheet
      for (const [frameName, bounds] of Object.entries(frameData)) {
        const rect = new this.PIXI.Rectangle(
          bounds.pos[0],
          bounds.pos[1],
          bounds.size[0],
          bounds.size[1]
        );

        // Create texture - handle PIXI v7 and v8 API differences
        let frameTexture: PIXITexture;
        if (sheetTexture.baseTexture) {
          frameTexture = new this.PIXI.Texture(sheetTexture.baseTexture, rect);
        } else if (sheetTexture.source) {
          frameTexture = new this.PIXI.Texture({ source: sheetTexture.source, frame: rect } as unknown);
        } else {
          frameTexture = new this.PIXI.Texture(sheetTexture, rect);
        }
        this.textureCache[frameName] = frameTexture;

        // Store HD plist values in gameSheet
        if (!gameSheetData[frameName]) {
          (gameSheetData as Record<string, SpriteMetadata>)[frameName] = bounds.gameSheetData;
        }
      }

      this._newIconsLoaded.add(iconStr);
    } catch (error) {
      console.warn(`Failed to load from plist for ${iconStr}:`, (error as Error).message);
    }
  }

  /**
   * Check if an icon was loaded from plist (new 2.2 format)
   */
  isNewIcon(form: string, id: number): boolean {
    const internalForm = parseIconForm(form);
    const iconStr = `${internalForm}_${padZero(this.validateIconID(id, internalForm))}`;
    return this._newIconsLoaded.has(iconStr);
  }

  /**
   * Parse plist XML to extract frame data
   */
  private _parsePlist(plistText: string): Record<string, {
    pos: [number, number];
    size: [number, number];
    gameSheetData: SpriteMetadata;
  }> {
    const parser = new DOMParser();
    const plist = parser.parseFromString(plistText, 'text/xml');
    const dict = plist.querySelector('plist > dict > dict');
    if (!dict) return {};

    const children = Array.from(dict.children);
    const frameData: Record<string, {
      pos: [number, number];
      size: [number, number];
      gameSheetData: SpriteMetadata;
    }> = {};

    for (let i = 0; i < children.length; i += 2) {
      const keyEl = children[i];
      const dictEl = children[i + 1];

      if (keyEl.tagName !== 'key' || dictEl.tagName !== 'dict') continue;

      const frameName = keyEl.textContent || '';
      const frameDict = Array.from(dictEl.children);
      const frame: {
        pos?: [number, number];
        size?: [number, number];
        gameSheetData: Partial<SpriteMetadata>;
      } = { gameSheetData: {} };

      for (let j = 0; j < frameDict.length; j += 2) {
        const propKey = frameDict[j].textContent;
        const propValue = frameDict[j + 1];

        if (propKey === 'spriteOffset') {
          const offset = this._parsePoint(propValue.textContent || '');
          frame.gameSheetData.spriteOffset = offset;
        } else if (propKey === 'spriteSize') {
          const size = this._parsePoint(propValue.textContent || '');
          frame.gameSheetData.spriteSize = size;
        } else if (propKey === 'spriteSourceSize') {
          const size = this._parsePoint(propValue.textContent || '');
          frame.gameSheetData.spriteSourceSize = size;
        } else if (propKey === 'textureRect') {
          const content = propValue.textContent || '';
          const rectData = content.slice(1, -1).split('},{');
          frame.pos = this._parsePoint(rectData[0]);
          frame.size = this._parsePoint(rectData[1]);
        } else if (propKey === 'textureRotated') {
          const isRotated = propValue.tagName === 'true';
          frame.gameSheetData.textureRotated = isRotated;
          if (isRotated && frame.size) {
            frame.size.reverse() as [number, number];
          }
        }
      }

      if (frame.pos && frame.size) {
        frameData[frameName] = {
          pos: frame.pos,
          size: frame.size,
          gameSheetData: frame.gameSheetData as SpriteMetadata,
        };
      }
    }

    return frameData;
  }

  /**
   * Parse "{x, y}" format to [x, y] array
   */
  private _parsePoint(str: string): [number, number] {
    const nums = str.replace(/[^0-9,-]/g, '').split(',').map((x) => parseInt(x, 10));
    return [nums[0] || 0, nums[1] || 0];
  }

  /**
   * Create a loader proxy for the Icon class
   */
  private _createLoaderProxy() {
    const self = this;
    return {
      resources: new Proxy({} as Record<string, { texture: PIXITexture }>, {
        get(_target, prop: string) {
          const texture = self.textureCache[prop];
          if (texture) {
            return { texture };
          }
          return undefined;
        },
      }),
    };
  }

  /**
   * Render a single icon to canvas
   */
  async render(options: RenderOptions = {}): Promise<HTMLCanvasElement> {
    const {
      form = 'cube',
      iconID = 1,
      col1 = 0,
      col2 = 3,
      glow = false,
      glowColor,
      size = this.defaultSize,
    } = options;

    const internalForm = parseIconForm(form);
    const validID = this.validateIconID(iconID, internalForm);

    // Load textures
    await this.loadTextures(internalForm, validID);

    // Create PIXI application
    const app = new this.PIXI.Application({
      width: size,
      height: size,
      backgroundAlpha: 0,
      antialias: true,
      resolution: 1,
    });

    const parsedCol1 = parseIconColor(col1);
    const parsedCol2 = parseIconColor(col2);
    const parsedGlow = glowColor ? parseIconColor(glowColor) : null;
    const isNewIcon = this.isNewIcon(internalForm, validID);

    return new Promise((resolve) => {
      new Icon(
        this.PIXI,
        {
          app,
          form: internalForm,
          id: validID,
          col1: parsedCol1,
          col2: parsedCol2,
          colG: parsedGlow,
          glow,
          new: isNewIcon,
        },
        {
          loader: this._createLoaderProxy(),
          loadedTextures: this.textureCache,
          iconCounts: iconCountsData,
          gameSheet: gameSheetData,
        },
        (iconInstance) => {
          iconInstance.sprite.position.set(size / 2, size / 2);
          (app.renderer as { render: (stage: unknown) => void }).render(app.stage);
          resolve(app.view);
        }
      );
    });
  }

  /**
   * Render icon and return as data URL
   */
  async toDataURL(options: RenderOptions = {}): Promise<string> {
    const canvas = await this.render(options);
    return canvas.toDataURL('image/png');
  }

  /**
   * Render icon and return as Blob
   */
  async toBlob(options: RenderOptions = {}): Promise<Blob> {
    const canvas = await this.render(options);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/png');
    });
  }

  /**
   * Render multiple icons at once
   */
  async renderMultiple(
    options: {
      forms?: FormName[];
      iconIDs?: Partial<Record<FormName, number>>;
      col1?: number | string;
      col2?: number | string;
      glow?: boolean;
      glowColor?: number | string;
      size?: number;
    } = {}
  ): Promise<MultiIconResult> {
    const {
      forms = ALL_FORMS,
      iconIDs = {},
      col1 = 0,
      col2 = 3,
      glow = false,
      glowColor,
      size = this.defaultSize,
    } = options;

    const icons: Partial<Record<FormName, HTMLCanvasElement>> = {};
    const dataURLs: Partial<Record<FormName, string>> = {};

    await Promise.all(
      forms.map(async (form) => {
        const canvas = await this.render({
          form,
          iconID: iconIDs[form] || 1,
          col1,
          col2,
          glow,
          glowColor,
          size,
        });
        icons[form] = canvas;
        dataURLs[form] = canvas.toDataURL('image/png');
      })
    );

    return { icons, dataURLs };
  }

  /**
   * Render all icons for a player's avatar set
   */
  async renderAvatarSet(
    avatarData: {
      cube?: number;
      ship?: number;
      ball?: number;
      ufo?: number;
      wave?: number;
      robot?: number;
      spider?: number;
      swing?: number;
      jetpack?: number;
      col1: number;
      col2: number;
      /** Separate glow color (2.2+ feature) */
      glowColor?: number;
      glow?: boolean;
    },
    options: { size?: number; forms?: FormName[] } = {}
  ): Promise<MultiIconResult> {
    const { size = this.defaultSize, forms = ALL_FORMS } = options;

    return this.renderMultiple({
      forms,
      iconIDs: {
        cube: avatarData.cube || 1,
        ship: avatarData.ship || 1,
        ball: avatarData.ball || 1,
        ufo: avatarData.ufo || 1,
        wave: avatarData.wave || 1,
        robot: avatarData.robot || 1,
        spider: avatarData.spider || 1,
        swing: avatarData.swing || 1,
        jetpack: avatarData.jetpack || 1,
      },
      col1: avatarData.col1,
      col2: avatarData.col2,
      glowColor: avatarData.glowColor,
      glow: avatarData.glow,
      size,
    });
  }

  /**
   * Preload textures for faster rendering
   */
  async preload(icons: Array<{ form: string; id: number }>): Promise<void> {
    await Promise.all(
      icons.map(({ form, id }) => {
        const internalForm = parseIconForm(form);
        return this.loadTextures(internalForm, id);
      })
    );
  }

  /**
   * Clear the texture cache
   */
  clearCache(): void {
    Object.values(this.textureCache).forEach((texture) => {
      if (texture && texture.destroy) {
        texture.destroy(true);
      }
    });
    this.textureCache = {};
    this.loadingPromises = {};
    this._newIconsLoaded.clear();
  }
}

export default IconRenderer;
