import { describe, it, expect } from 'vitest';
import colors, {
  lime,
  green,
  cyan,
  blue,
  red,
  yellow,
  white,
  black,
  all,
  byIndex,
} from '../src/colors/index.js';

describe('colors module', () => {
  describe('named color exports', () => {
    it('should export lime as color 0', () => {
      expect(lime.index).toBe(0);
      expect(lime.r).toBe(125);
      expect(lime.g).toBe(255);
      expect(lime.b).toBe(0);
      expect(lime.hex).toBe('#7dff00');
    });

    it('should export green as color 1', () => {
      expect(green.index).toBe(1);
    });

    it('should export cyan as color 3', () => {
      expect(cyan.index).toBe(3);
      expect(cyan.r).toBe(0);
      expect(cyan.g).toBe(255);
      expect(cyan.b).toBe(255);
      expect(cyan.hex).toBe('#00ffff');
    });

    it('should export blue as color 5', () => {
      expect(blue.index).toBe(5);
    });

    it('should export red as color 9', () => {
      expect(red.index).toBe(9);
    });

    it('should export yellow as color 11', () => {
      expect(yellow.index).toBe(11);
    });

    it('should export white as color 12', () => {
      expect(white.index).toBe(12);
      expect(white.r).toBe(255);
      expect(white.g).toBe(255);
      expect(white.b).toBe(255);
      expect(white.hex).toBe('#ffffff');
    });

    it('should export black as color 15', () => {
      expect(black.index).toBe(15);
      expect(black.r).toBe(0);
      expect(black.g).toBe(0);
      expect(black.b).toBe(0);
      expect(black.hex).toBe('#000000');
    });
  });

  describe('all colors object', () => {
    it('should contain all named colors', () => {
      expect(all.lime).toBe(lime);
      expect(all.green).toBe(green);
      expect(all.cyan).toBe(cyan);
      expect(all.white).toBe(white);
      expect(all.black).toBe(black);
    });

    it('should be the default export', () => {
      expect(colors).toBe(all);
    });
  });

  describe('byIndex lookup', () => {
    it('should contain all 107 colors', () => {
      expect(Object.keys(byIndex).length).toBe(107);
    });

    it('should allow lookup by index', () => {
      expect(byIndex[0]).toEqual(lime);
      expect(byIndex[3]).toEqual(cyan);
      expect(byIndex[12]).toEqual(white);
      expect(byIndex[15]).toEqual(black);
    });

    it('should have correct structure for each color', () => {
      for (let i = 0; i <= 106; i++) {
        const color = byIndex[i];
        expect(color).toBeDefined();
        expect(color.index).toBe(i);
        expect(typeof color.r).toBe('number');
        expect(typeof color.g).toBe('number');
        expect(typeof color.b).toBe('number');
        expect(color.hex).toMatch(/^#[0-9a-f]{6}$/);
        expect(typeof color.decimal).toBe('number');
      }
    });
  });

  describe('color value consistency', () => {
    it('should have consistent hex and decimal values', () => {
      for (let i = 0; i <= 106; i++) {
        const color = byIndex[i];
        const expectedDecimal = (color.r << 16) | (color.g << 8) | color.b;
        expect(color.decimal).toBe(expectedDecimal);
        expect(color.hex).toBe('#' + expectedDecimal.toString(16).padStart(6, '0'));
      }
    });
  });
});
