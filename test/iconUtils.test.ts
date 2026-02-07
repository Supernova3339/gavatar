import { describe, it, expect } from 'vitest';
import {
  parseIconForm,
  getFormMetadata,
  getFormDisplayName,
  internalToFormName,
  isComplexForm,
  validateIconID,
  padZero,
  validNum,
  getIconCount,
  getAllForms,
  ALL_FORMS,
} from '../src/utils/iconUtils.js';

describe('iconUtils', () => {
  describe('parseIconForm', () => {
    it('should parse user-friendly form names', () => {
      expect(parseIconForm('cube')).toBe('player');
      expect(parseIconForm('icon')).toBe('player');
      expect(parseIconForm('ship')).toBe('ship');
      expect(parseIconForm('ball')).toBe('player_ball');
      expect(parseIconForm('ufo')).toBe('bird');
      expect(parseIconForm('wave')).toBe('dart');
      expect(parseIconForm('robot')).toBe('robot');
      expect(parseIconForm('spider')).toBe('spider');
      expect(parseIconForm('swing')).toBe('swing');
      expect(parseIconForm('jetpack')).toBe('jetpack');
    });

    it('should handle case insensitivity', () => {
      expect(parseIconForm('CUBE')).toBe('player');
      expect(parseIconForm('Ship')).toBe('ship');
    });

    it('should default to player for invalid input', () => {
      expect(parseIconForm('')).toBe('player');
      expect(parseIconForm(null)).toBe('player');
      expect(parseIconForm(undefined)).toBe('player');
      expect(parseIconForm('invalid')).toBe('player');
    });
  });

  describe('getFormMetadata', () => {
    it('should return form metadata', () => {
      const cubeMeta = getFormMetadata('cube');
      expect(cubeMeta).not.toBeNull();
      expect(cubeMeta?.form).toBe('player');
      expect(cubeMeta?.name).toBe('Icon');
    });

    it('should indicate complex forms', () => {
      const robotMeta = getFormMetadata('robot');
      expect(robotMeta?.spicy).toBe(true);

      const spiderMeta = getFormMetadata('spider');
      expect(spiderMeta?.spicy).toBe(true);

      const cubeMeta = getFormMetadata('cube');
      expect(cubeMeta?.spicy).toBeUndefined();
    });

    it('should return null for invalid forms', () => {
      expect(getFormMetadata('invalid')).toBeNull();
    });
  });

  describe('getFormDisplayName', () => {
    it('should convert internal names to display names', () => {
      expect(getFormDisplayName('player')).toBe('icon');
      expect(getFormDisplayName('player_ball')).toBe('ball');
      expect(getFormDisplayName('bird')).toBe('ufo');
      expect(getFormDisplayName('dart')).toBe('wave');
    });

    it('should return input for unmapped names', () => {
      expect(getFormDisplayName('robot')).toBe('robot');
      expect(getFormDisplayName('spider')).toBe('spider');
    });
  });

  describe('internalToFormName', () => {
    it('should convert internal form names to user form names', () => {
      expect(internalToFormName('player')).toBe('cube');
      expect(internalToFormName('ship')).toBe('ship');
      expect(internalToFormName('player_ball')).toBe('ball');
      expect(internalToFormName('bird')).toBe('ufo');
      expect(internalToFormName('dart')).toBe('wave');
      expect(internalToFormName('robot')).toBe('robot');
      expect(internalToFormName('spider')).toBe('spider');
      expect(internalToFormName('swing')).toBe('swing');
      expect(internalToFormName('jetpack')).toBe('jetpack');
    });
  });

  describe('isComplexForm', () => {
    it('should return true for robot and spider', () => {
      expect(isComplexForm('robot')).toBe(true);
      expect(isComplexForm('spider')).toBe(true);
    });

    it('should return false for simple forms', () => {
      expect(isComplexForm('cube')).toBe(false);
      expect(isComplexForm('ship')).toBe(false);
      expect(isComplexForm('ball')).toBe(false);
      expect(isComplexForm('ufo')).toBe(false);
      expect(isComplexForm('wave')).toBe(false);
      expect(isComplexForm('swing')).toBe(false);
      expect(isComplexForm('jetpack')).toBe(false);
    });
  });

  describe('validateIconID', () => {
    it('should clamp ID to valid range', () => {
      expect(validateIconID(1, 'cube')).toBe(1);
      expect(validateIconID(999, 'cube')).toBeLessThanOrEqual(500);
    });

    it('should default to 1 when ID is 0 or falsy', () => {
      // 0 is falsy so parseInt(...) || 1 returns 1
      expect(validateIconID(0, 'cube')).toBe(1);
      expect(validateIconID(0, 'ball')).toBe(1);
      expect(validateIconID(0, 'ship')).toBe(1);
      expect(validateIconID(0, 'robot')).toBe(1);
    });

    it('should handle negative IDs', () => {
      expect(validateIconID(-5, 'cube')).toBe(5);
    });

    it('should handle string IDs', () => {
      expect(validateIconID('10', 'cube')).toBe(10);
    });
  });

  describe('padZero', () => {
    it('should pad single digits', () => {
      expect(padZero(0)).toBe('00');
      expect(padZero(1)).toBe('01');
      expect(padZero(9)).toBe('09');
    });

    it('should not pad double digits', () => {
      expect(padZero(10)).toBe('10');
      expect(padZero(99)).toBe('99');
    });

    it('should handle triple digits', () => {
      expect(padZero(100)).toBe('100');
    });
  });

  describe('validNum', () => {
    it('should return number for valid input', () => {
      expect(validNum(5, 0)).toBe(5);
      expect(validNum('10', 0)).toBe(10);
      expect(validNum(0, 99)).toBe(0);
    });

    it('should return default for NaN-producing input', () => {
      expect(validNum(undefined, 5)).toBe(5); // Number(undefined) = NaN
      expect(validNum(NaN, 5)).toBe(5);
      expect(validNum('abc', 5)).toBe(5);
    });

    it('should return 0 for null (Number(null) = 0)', () => {
      expect(validNum(null, 5)).toBe(0); // Number(null) = 0, not NaN
    });
  });

  describe('getIconCount', () => {
    it('should return icon count for valid forms', () => {
      expect(getIconCount('cube')).toBeGreaterThan(0);
      expect(getIconCount('ship')).toBeGreaterThan(0);
      expect(getIconCount('robot')).toBeGreaterThan(0);
    });

    it('should return cube count for invalid forms (defaults to player)', () => {
      // parseIconForm('invalid') returns 'player', so we get cube count
      expect(getIconCount('invalid')).toBe(getIconCount('cube'));
    });
  });

  describe('getAllForms', () => {
    it('should return all form names', () => {
      const forms = getAllForms();
      expect(forms).toContain('cube');
      expect(forms).toContain('ship');
      expect(forms).toContain('ball');
      expect(forms).toContain('ufo');
      expect(forms).toContain('wave');
      expect(forms).toContain('robot');
      expect(forms).toContain('spider');
      expect(forms).toContain('swing');
      expect(forms).toContain('jetpack');
    });
  });

  describe('ALL_FORMS', () => {
    it('should contain 9 forms', () => {
      expect(ALL_FORMS.length).toBe(9);
    });

    it('should be the same as getAllForms', () => {
      expect(ALL_FORMS).toEqual(getAllForms());
    });
  });
});
