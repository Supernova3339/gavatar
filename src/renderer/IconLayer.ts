/**
 * IconLayer - Individual colored layer within an IconPart
 * Represents a single sprite with color tinting
 */

import type { PIXINamespace, PIXISprite, SpriteMetadata } from '../types.js';
import { colorNames, validNum } from '../utils/iconUtils.js';

const WHITE = 0xffffff;

export interface IconLayerOptions {
  gameSheet?: Record<string, SpriteMetadata>;
  loadedTextures?: Record<string, unknown>;
  loader?: { resources: Record<string, { texture: unknown }> } | null;
}

export class IconLayer {
  sprite: PIXISprite;
  colorType: string;
  colorName: string;
  color: number;
  offsets: SpriteMetadata;
  angleOffset: number;

  /**
   * Create an IconLayer
   * @param PIXI - PIXI.js namespace
   * @param path - Sprite path/filename
   * @param color - Color value (decimal)
   * @param colorType - Type: "1"=primary, "2"=secondary, "g"=glow, "w"=white, "u"=ufo
   * @param isNew - Whether this is a 2.2 format icon
   * @param options - Additional options
   */
  constructor(
    PIXI: PIXINamespace,
    path: string,
    color: number,
    colorType: string,
    isNew: boolean,
    options: IconLayerOptions = {}
  ) {
    const { gameSheet = {}, loadedTextures = {}, loader = null } = options;

    this.offsets = gameSheet[path] || { spriteOffset: [0, 0], spriteSize: [0, 0] };

    // Get texture from appropriate source
    let texture = PIXI.Texture.EMPTY;
    if (isNew && loadedTextures[path]) {
      texture = loadedTextures[path] as typeof texture;
    } else if (loader?.resources?.[path]) {
      texture = loader.resources[path].texture as typeof texture;
    }

    this.sprite = new PIXI.Sprite(texture) as PIXISprite;
    this.colorType = colorType;
    this.colorName = colorNames[colorType] || colorType;
    this.color = WHITE;
    this.setColor(color);

    // Apply position offsets
    this.sprite.position.x += this.offsets.spriteOffset[0];
    this.sprite.position.y -= this.offsets.spriteOffset[1];

    // Handle rotated textures (2.2 icons)
    if (this.offsets.textureRotated) {
      this.sprite.angle = -90;
    }
    this.angleOffset = this.sprite.angle;

    this.sprite.anchor.set(0.5);
  }

  /**
   * Set the tint color of this layer
   */
  setColor(color: number): void {
    this.color = validNum(color, WHITE);
    this.sprite.tint = this.color;
  }
}

export default IconLayer;
