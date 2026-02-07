/**
 * Icon utility functions for Geometry Dash icons
 */

import type { FormName, InternalFormName, FormMetadata } from '../types.js';
import forms from '../data/forms.json';
import gameSheet from '../data/gameSheet.json';
import iconCounts from '../data/iconCounts.json';

// Type the imported data - use looser types for JSON arrays
const formsData = forms as Record<string, FormMetadata>;
const gameSheetData = gameSheet as Record<string, {
  spriteOffset: number[];
  spriteSize: number[];
  spriteSourceSize?: number[];
  textureRotated?: boolean;
}>;
const iconCountsData = iconCounts as Record<string, number>;

/**
 * Form name mappings (internal form names to user-friendly names)
 */
export const formNames: Record<string, string> = {
  player: 'icon',
  player_ball: 'ball',
  bird: 'ufo',
  dart: 'wave',
};

/**
 * Color type display names
 */
export const colorNames: Record<string, string> = {
  '1': 'Color 1',
  '2': 'Color 2',
  'g': 'Glow',
  'w': 'White',
  'u': 'UFO Dome',
};

/**
 * Y-axis offsets for UI positioning
 */
export const yOffsets: Record<string, number> = {
  ball: -10,
  ufo: 30,
  spider: 7,
  swing: -15,
};

/**
 * All available form names
 */
export const ALL_FORMS: FormName[] = [
  'cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'
];

/**
 * Parse icon form name to internal form
 */
export function parseIconForm(form: string | undefined | null): InternalFormName {
  if (!form) return 'player';
  const lowerForm = String(form).toLowerCase();
  const foundForm = formsData[lowerForm];
  return foundForm ? foundForm.form : 'player';
}

/**
 * Get form metadata
 */
export function getFormMetadata(form: string): FormMetadata | null {
  if (!form) return formsData['icon'] || null;
  const lowerForm = String(form).toLowerCase();
  return formsData[lowerForm] || null;
}

/**
 * Get user-friendly form name from internal name
 */
export function getFormDisplayName(internalForm: string): string {
  return formNames[internalForm] || internalForm;
}

/**
 * Convert internal form name to user-friendly form name
 */
export function internalToFormName(internalForm: InternalFormName): FormName {
  const mapping: Record<InternalFormName, FormName> = {
    player: 'cube',
    ship: 'ship',
    player_ball: 'ball',
    bird: 'ufo',
    dart: 'wave',
    robot: 'robot',
    spider: 'spider',
    swing: 'swing',
    jetpack: 'jetpack',
  };
  return mapping[internalForm] || 'cube';
}

/**
 * Check if form is a complex/animated form (robot or spider)
 */
export function isComplexForm(form: string): boolean {
  const lowerForm = String(form).toLowerCase();
  const metadata = formsData[lowerForm];
  return metadata ? !!metadata.spicy : false;
}

/**
 * Validate and normalize icon ID
 */
export function validateIconID(
  id: number | string | undefined,
  form: string,
  counts: Record<string, number> = iconCountsData
): number {
  const numId = Math.abs(parseInt(String(id), 10) || 1);
  const internalForm = parseIconForm(form);
  const maxCount = counts[internalForm] || 1;
  let realID = Math.min(maxCount, numId);
  if (realID === 0 && !['player', 'player_ball'].includes(internalForm)) {
    realID = 1;
  }
  return realID;
}

/**
 * Pad number to 2 digits
 */
export function padZero(num: number): string {
  const numStr = num.toString();
  return num < 10 ? '0' + numStr : numStr;
}

/**
 * Safely convert value to number with fallback
 */
export function validNum(val: unknown, defaultVal: number): number {
  const colVal = Number(val);
  return isNaN(colVal) ? defaultVal : colVal;
}

/**
 * Get icon count for a form
 */
export function getIconCount(form: string): number {
  const internalForm = parseIconForm(form);
  return iconCountsData[internalForm] || 0;
}

/**
 * Get all available form names
 */
export function getAllForms(): FormName[] {
  return [...ALL_FORMS];
}

/**
 * Check if sprite exists in gameSheet
 */
export function spriteExists(spritePath: string): boolean {
  return spritePath in gameSheetData;
}

/**
 * Get sprite metadata from gameSheet
 */
export function getSpriteMetadata(spritePath: string) {
  return gameSheetData[spritePath] || null;
}

/**
 * Build sprite path for an icon part
 */
export function buildSpritePath(form: string, id: number, layer: string): string {
  return `${form}_${padZero(id)}_${layer}.png`;
}

// Re-export data
export { formsData as forms, iconCountsData as iconCounts, gameSheetData as gameSheet };
