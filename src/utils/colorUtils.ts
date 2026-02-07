/**
 * Color utility functions for Geometry Dash icons
 */

import type { RGB, ColorValue, ColorInfo } from '../types.js';
import colors from '../data/colors.json';

const WHITE = 0xffffff;

// Type the colors data
const colorData = colors as Record<string, RGB>;

/**
 * Convert RGB object to decimal color value
 */
export function rgbToDecimal(rgb: RGB): number {
  return (rgb.r << 16) + (rgb.g << 8) + rgb.b;
}

/**
 * Convert decimal color to RGB object
 */
export function decimalToRGB(decimal: number): RGB {
  return {
    r: (decimal >> 16) & 0xff,
    g: (decimal >> 8) & 0xff,
    b: decimal & 0xff,
  };
}

/**
 * Convert hex string to decimal
 */
export function hexToDecimal(hex: string): number {
  const clean = hex.replace(/^#/, '');
  return parseInt(clean, 16);
}

/**
 * Convert decimal to hex string
 */
export function decimalToHex(decimal: number): string {
  return '#' + decimal.toString(16).padStart(6, '0');
}

/**
 * Get RGB values for a GD color index
 */
export function getColorRGB(index: number): RGB | null {
  return colorData[String(index)] || null;
}

/**
 * Convert GD color index to hex string
 */
export function colorIndexToHex(index: number): string | null {
  const rgb = getColorRGB(index);
  if (!rgb) return null;
  return decimalToHex(rgbToDecimal(rgb));
}

/**
 * Convert GD color index to decimal
 */
export function colorIndexToDecimal(index: number): number | null {
  const rgb = getColorRGB(index);
  if (!rgb) return null;
  return rgbToDecimal(rgb);
}

/**
 * Parse any color format to decimal
 * Accepts: GD index (0-106), hex string, decimal number, RGB object
 */
export function parseIconColor(col: ColorValue | null | undefined): number {
  if (col === null || col === undefined) return WHITE;

  // Already a decimal color (large number)
  if (typeof col === 'number') {
    if (col >= 0 && col <= 106) {
      // GD color index
      const rgb = getColorRGB(col);
      return rgb ? rgbToDecimal(rgb) : WHITE;
    }
    return col; // Already decimal
  }

  // Hex string
  if (typeof col === 'string') {
    if (col.length >= 6) {
      return hexToDecimal(col);
    }
    // Try as index string
    const index = parseInt(col, 10);
    if (!isNaN(index)) {
      const rgb = getColorRGB(index);
      return rgb ? rgbToDecimal(rgb) : WHITE;
    }
  }

  // RGB object
  if (typeof col === 'object' && 'r' in col && 'g' in col && 'b' in col) {
    return rgbToDecimal(col);
  }

  return WHITE;
}

/**
 * Calculate glow color from icon colors
 * Returns col2 if not black, otherwise col1, or white if both are black
 */
export function getGlowColor(colors: Record<string, number>): number {
  const col1 = colors['1'] ?? WHITE;
  const col2 = colors['2'] ?? WHITE;
  const colG = colors['g'];

  if (colG !== undefined && colG !== null) {
    return colG;
  }

  let glowCol = col2 === 0 ? col1 : col2;
  if (glowCol === 0) glowCol = WHITE; // white glow if both colors are black

  return glowCol;
}

/**
 * Get all available colors as ColorInfo array
 */
export function getAllColors(): ColorInfo[] {
  const result: ColorInfo[] = [];
  for (let i = 0; i <= 106; i++) {
    const rgb = getColorRGB(i);
    if (rgb) {
      const decimal = rgbToDecimal(rgb);
      result.push({
        ...rgb,
        index: i,
        hex: decimalToHex(decimal),
        decimal,
      });
    }
  }
  return result;
}

/**
 * Get the total number of colors available
 */
export function getColorCount(): number {
  return 107; // 0-106
}

// Re-export color data
export { colors, WHITE };
