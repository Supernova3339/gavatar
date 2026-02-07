/**
 * IconPart - Represents a single icon part with multiple color layers
 * For simple icons, there's one part. For robot/spider, there are multiple parts.
 */

import type { PIXINamespace, PIXIContainer, AnimationPart, SpriteMetadata } from '../types.js';
import { IconLayer, type IconLayerOptions } from './IconLayer.js';
import { getGlowColor } from '../utils/colorUtils.js';
import { padZero } from '../utils/iconUtils.js';

const WHITE = 0xffffff;

export interface IconPartOptions extends IconLayerOptions {
  part?: AnimationPart;
  skipGlow?: boolean;
  onlyGlow?: boolean;
  noDome?: boolean;
  new?: boolean;
}

export class IconPart {
  sprite: PIXIContainer;
  sections: IconLayer[];
  part?: AnimationPart;

  /**
   * Create an IconPart
   * @param PIXI - PIXI.js namespace
   * @param form - Icon form (internal name)
   * @param id - Icon ID
   * @param colors - Color values object
   * @param glow - Whether glow is enabled
   * @param options - Additional options
   */
  constructor(
    PIXI: PIXINamespace,
    form: string,
    id: number,
    colors: Record<string, number>,
    glow: boolean,
    options: IconPartOptions = {}
  ) {
    const {
      part,
      skipGlow,
      onlyGlow,
      noDome,
      new: isNew = false,
      gameSheet = {},
      loadedTextures = {},
      loader = null,
    } = options;

    // Add glow if primary color is black
    if (colors['1'] === 0 && !skipGlow) {
      glow = true;
    }

    const iconPath = `${form}_${padZero(id)}`;
    const partString = part ? '_' + padZero(part.part) : '';
    const sections: Record<string, IconLayer> = {};

    if (part) {
      this.part = part;
    }

    this.sprite = new PIXI.Container() as PIXIContainer;
    this.sections = [];

    const layerOptions: IconLayerOptions = { gameSheet, loadedTextures, loader };

    // Glow layer
    if (!skipGlow) {
      const glowCol = getGlowColor(colors);
      sections['glow'] = new IconLayer(
        PIXI,
        `${iconPath}${partString}_glow_001.png`,
        glowCol,
        'g',
        isNew,
        layerOptions
      );
      if (!glow) {
        sections['glow'].sprite.visible = false;
      }
    }

    // Main layers (not glow-only mode)
    if (!onlyGlow) {
      // UFO dome
      if (form === 'bird' && !noDome) {
        sections['ufo'] = new IconLayer(
          PIXI,
          `${iconPath}_3_001.png`,
          WHITE,
          'u',
          isNew,
          layerOptions
        );
      }

      // Primary color layer
      sections['col1'] = new IconLayer(
        PIXI,
        `${iconPath}${partString}_001.png`,
        colors['1'],
        '1',
        isNew,
        layerOptions
      );

      // Secondary color layer
      sections['col2'] = new IconLayer(
        PIXI,
        `${iconPath}${partString}_2_001.png`,
        colors['2'],
        '2',
        isNew,
        layerOptions
      );

      // White/extra layer (if exists)
      const extraPath = `${iconPath}${partString}_extra_001.png`;
      if (gameSheet[extraPath]) {
        sections['white'] = new IconLayer(
          PIXI,
          extraPath,
          colors['w'] ?? WHITE,
          'w',
          isNew,
          layerOptions
        );
      }
    }

    // Add layers in correct order
    const layerOrder = ['glow', 'ufo', 'col2', 'col1', 'white']
      .map((x) => sections[x])
      .filter((x): x is IconLayer => x !== undefined);

    layerOrder.forEach((layer) => {
      this.sections.push(layer);
      this.sprite.addChild(layer.sprite);
    });
  }
}

export default IconPart;
