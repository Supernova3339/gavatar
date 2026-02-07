/**
 * Utility functions for Geometry Dash icons and colors
 *
 * @example
 * ```typescript
 * import { getColorRGB, parseIconForm, validateIconID } from 'gavatar/utils';
 * ```
 */

export {
  rgbToDecimal,
  decimalToRGB,
  hexToDecimal,
  decimalToHex,
  getColorRGB,
  colorIndexToHex,
  colorIndexToDecimal,
  parseIconColor,
  getGlowColor,
  getAllColors,
  getColorCount,
  colors,
} from './colorUtils.js';

export {
  parseIconForm,
  getFormMetadata,
  getFormDisplayName,
  internalToFormName,
  isComplexForm,
  getAllForms,
  ALL_FORMS,
  validateIconID,
  getIconCount,
  padZero,
  validNum,
  spriteExists,
  getSpriteMetadata,
  buildSpritePath,
  formNames,
  colorNames,
  yOffsets,
  forms,
  iconCounts,
  gameSheet,
} from './iconUtils.js';
