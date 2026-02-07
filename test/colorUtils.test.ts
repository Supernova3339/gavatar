import { describe, it, expect } from 'vitest';
import {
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
} from '../src/utils/colorUtils.js';

describe('colorUtils', () => {
  describe('rgbToDecimal', () => {
    it('should convert RGB to decimal', () => {
      expect(rgbToDecimal({ r: 255, g: 0, b: 0 })).toBe(0xff0000);
      expect(rgbToDecimal({ r: 0, g: 255, b: 0 })).toBe(0x00ff00);
      expect(rgbToDecimal({ r: 0, g: 0, b: 255 })).toBe(0x0000ff);
      expect(rgbToDecimal({ r: 255, g: 255, b: 255 })).toBe(0xffffff);
      expect(rgbToDecimal({ r: 0, g: 0, b: 0 })).toBe(0x000000);
    });

    it('should handle lime (GD color 0)', () => {
      expect(rgbToDecimal({ r: 125, g: 255, b: 0 })).toBe(0x7dff00);
    });
  });

  describe('decimalToRGB', () => {
    it('should convert decimal to RGB', () => {
      expect(decimalToRGB(0xff0000)).toEqual({ r: 255, g: 0, b: 0 });
      expect(decimalToRGB(0x00ff00)).toEqual({ r: 0, g: 255, b: 0 });
      expect(decimalToRGB(0x0000ff)).toEqual({ r: 0, g: 0, b: 255 });
      expect(decimalToRGB(0xffffff)).toEqual({ r: 255, g: 255, b: 255 });
      expect(decimalToRGB(0x000000)).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('hexToDecimal', () => {
    it('should convert hex string to decimal', () => {
      expect(hexToDecimal('#ff0000')).toBe(0xff0000);
      expect(hexToDecimal('ff0000')).toBe(0xff0000);
      expect(hexToDecimal('#FFFFFF')).toBe(0xffffff);
      expect(hexToDecimal('000000')).toBe(0);
    });
  });

  describe('decimalToHex', () => {
    it('should convert decimal to hex string', () => {
      expect(decimalToHex(0xff0000)).toBe('#ff0000');
      expect(decimalToHex(0xffffff)).toBe('#ffffff');
      expect(decimalToHex(0)).toBe('#000000');
    });
  });

  describe('getColorRGB', () => {
    it('should return RGB for valid GD color indices', () => {
      // Color 0 = lime
      expect(getColorRGB(0)).toEqual({ r: 125, g: 255, b: 0 });
      // Color 3 = cyan
      expect(getColorRGB(3)).toEqual({ r: 0, g: 255, b: 255 });
      // Color 12 = white
      expect(getColorRGB(12)).toEqual({ r: 255, g: 255, b: 255 });
      // Color 15 = black
      expect(getColorRGB(15)).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should return null for invalid indices', () => {
      expect(getColorRGB(-1)).toBeNull();
      expect(getColorRGB(999)).toBeNull();
    });
  });

  describe('colorIndexToHex', () => {
    it('should convert GD color index to hex', () => {
      expect(colorIndexToHex(0)).toBe('#7dff00'); // lime
      expect(colorIndexToHex(3)).toBe('#00ffff'); // cyan
    });

    it('should return null for invalid indices', () => {
      expect(colorIndexToHex(999)).toBeNull();
    });
  });

  describe('colorIndexToDecimal', () => {
    it('should convert GD color index to decimal', () => {
      expect(colorIndexToDecimal(0)).toBe(0x7dff00); // lime
      expect(colorIndexToDecimal(3)).toBe(0x00ffff); // cyan
    });

    it('should return null for invalid indices', () => {
      expect(colorIndexToDecimal(999)).toBeNull();
    });
  });

  describe('parseIconColor', () => {
    it('should parse GD color index', () => {
      expect(parseIconColor(0)).toBe(0x7dff00); // lime
      expect(parseIconColor(3)).toBe(0x00ffff); // cyan
    });

    it('should parse hex string', () => {
      expect(parseIconColor('#ff0000')).toBe(0xff0000);
      expect(parseIconColor('ff0000')).toBe(0xff0000);
    });

    it('should pass through large decimal values', () => {
      expect(parseIconColor(0xff0000)).toBe(0xff0000);
    });

    it('should parse RGB object', () => {
      expect(parseIconColor({ r: 255, g: 0, b: 0 })).toBe(0xff0000);
    });

    it('should return white for null/undefined', () => {
      expect(parseIconColor(null)).toBe(0xffffff);
      expect(parseIconColor(undefined)).toBe(0xffffff);
    });
  });

  describe('getGlowColor', () => {
    it('should return col2 if not black', () => {
      expect(getGlowColor({ '1': 0xff0000, '2': 0x00ff00 })).toBe(0x00ff00);
    });

    it('should return col1 if col2 is black', () => {
      expect(getGlowColor({ '1': 0xff0000, '2': 0 })).toBe(0xff0000);
    });

    it('should return white if both are black', () => {
      expect(getGlowColor({ '1': 0, '2': 0 })).toBe(0xffffff);
    });

    it('should use explicit glow color if provided', () => {
      expect(getGlowColor({ '1': 0xff0000, '2': 0x00ff00, 'g': 0x0000ff })).toBe(0x0000ff);
    });
  });

  describe('getAllColors', () => {
    it('should return all 107 colors', () => {
      const colors = getAllColors();
      expect(colors.length).toBe(107);
    });

    it('should include all required fields', () => {
      const colors = getAllColors();
      colors.forEach((color) => {
        expect(color).toHaveProperty('r');
        expect(color).toHaveProperty('g');
        expect(color).toHaveProperty('b');
        expect(color).toHaveProperty('index');
        expect(color).toHaveProperty('hex');
        expect(color).toHaveProperty('decimal');
      });
    });
  });

  describe('getColorCount', () => {
    it('should return 107', () => {
      expect(getColorCount()).toBe(107);
    });
  });
});
