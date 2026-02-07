/**
 * Gavatar/colors - Named color exports for Geometry Dash
 *
 * Access colors by name:
 *   import { lime, green, cyan } from 'gavatar/colors';
 *
 * Or get all colors:
 *   import colors from 'gavatar/colors';
 *   colors.lime // { r: 125, g: 255, b: 0, index: 0, hex: '#7dff00' }
 *
 * NOTE: Color names were generated with AI assistance because manually
 * naming 107 colors would be an unreasonable use of my time.
 */

import type { ColorInfo, RGB } from '../types.js';
import colorsData from '../data/colors.json';

const colorData = colorsData as Record<string, RGB>;

/**
 * Create a color object with additional data
 */
function makeColor(index: number): ColorInfo | null {
  const rgb = colorData[String(index)];
  if (!rgb) return null;
  const decimal = (rgb.r << 16) | (rgb.g << 8) | rgb.b;
  return {
    ...rgb,
    index,
    hex: '#' + decimal.toString(16).padStart(6, '0'),
    decimal,
  };
}

// Named color exports - organized by color family
// Names based on GD community conventions and color descriptions
// (AI-assisted naming because life is too short to name 107 colors manually)

// Bright primary colors (0-11) - the classic GD rainbow
export const lime = makeColor(0)!;
export const green = makeColor(1)!;
export const seafoam = makeColor(2)!;
export const cyan = makeColor(3)!;
export const skyBlue = makeColor(4)!;
export const blue = makeColor(5)!;
export const purple = makeColor(6)!;
export const magenta = makeColor(7)!;
export const hotPink = makeColor(8)!;
export const red = makeColor(9)!;
export const orange = makeColor(10)!;
export const yellow = makeColor(11)!;

// Special colors (12-18)
export const white = makeColor(12)!;
export const violet = makeColor(13)!;
export const gold = makeColor(14)!;
export const black = makeColor(15)!;
export const aqua = makeColor(16)!;
export const lightGray = makeColor(17)!;
export const darkGray = makeColor(18)!;

// Pastel/muted variants (19-29)
export const salmon = makeColor(19)!;
export const forest = makeColor(20)!;
export const teal = makeColor(21)!;
export const navy = makeColor(22)!;
export const indigo = makeColor(23)!;
export const plum = makeColor(24)!;
export const maroon = makeColor(25)!;
export const rust = makeColor(26)!;
export const olive = makeColor(27)!;
export const chartreuse = makeColor(28)!;
export const vermillion = makeColor(29)!;

// Earth tones (30-39)
export const chocolate = makeColor(30)!;
export const tan = makeColor(31)!;
export const moss = makeColor(32)!;
export const jade = makeColor(33)!;
export const steel = makeColor(34)!;
export const grape = makeColor(35)!;
export const berry = makeColor(36)!;
export const crimson = makeColor(37)!;
export const emerald = makeColor(38)!;
export const cobalt = makeColor(39)!;

// Pastel colors (40-52)
export const mint = makeColor(40)!;
export const periwinkle = makeColor(41)!;
export const cream = makeColor(42)!;
export const lavender = makeColor(43)!;
export const turquoise = makeColor(44)!;
export const espresso = makeColor(45)!;
export const latte = makeColor(46)!;
export const lilac = makeColor(47)!;
export const coral = makeColor(48)!;
export const slate = makeColor(49)!;
export const midnight = makeColor(50)!;
export const blush = makeColor(51)!;
export const iris = makeColor(52)!;

// Deep reds and browns (53-69)
export const blood = makeColor(53)!;
export const oxblood = makeColor(54)!;
export const wine = makeColor(55)!;
export const rosewood = makeColor(56)!;
export const sienna = makeColor(57)!;
export const mahogany = makeColor(58)!;
export const terracotta = makeColor(59)!;
export const chestnut = makeColor(60)!;
export const walnut = makeColor(61)!;
export const peach = makeColor(62)!;
export const apricot = makeColor(63)!;
export const cedar = makeColor(64)!;
export const bronze = makeColor(65)!;
export const sepia = makeColor(66)!;
export const khaki = makeColor(67)!;
export const umber = makeColor(68)!;
export const coffee = makeColor(69)!;

// Light pastels (70-75)
export const buttercream = makeColor(70)!;
export const champagne = makeColor(71)!;
export const honeydew = makeColor(72)!;
export const pistachio = makeColor(73)!;
export const seafoamLight = makeColor(74)!;
export const aquamarine = makeColor(75)!;

// Teals and greens (76-82)
export const juniper = makeColor(76)!;
export const pine = makeColor(77)!;
export const spruce = makeColor(78)!;
export const hunterGreen = makeColor(79)!;
export const darkGreen = makeColor(80)!;
export const darkTeal = makeColor(81)!;
export const deepTeal = makeColor(82)!;

// Blues (83-90)
export const babyBlue = makeColor(83)!;
export const sapphire = makeColor(84)!;
export const cerulean = makeColor(85)!;
export const denim = makeColor(86)!;
export const prussian = makeColor(87)!;
export const cornflower = makeColor(88)!;
export const cadet = makeColor(89)!;
export const oxford = makeColor(90)!;

// Grays and purples (91-104)
export const silver = makeColor(91)!;
export const royalPurple = makeColor(92)!;
export const eggplant = makeColor(93)!;
export const charcoal = makeColor(94)!;
export const amethyst = makeColor(95)!;
export const wisteria = makeColor(96)!;
export const dustyPurple = makeColor(97)!;
export const orchid = makeColor(98)!;
export const mauve = makeColor(99)!;
export const mulberry = makeColor(100)!;
export const plumDark = makeColor(101)!;
export const gray = makeColor(102)!;
export const magentaDark = makeColor(103)!;
export const burgundy = makeColor(104)!;

// Special/accent colors (105-106)
export const neonGreen = makeColor(105)!;
export const skyLight = makeColor(106)!;

// Export all colors as object
export const all: Record<string, ColorInfo> = {
  lime, green, seafoam, cyan, skyBlue, blue, purple, magenta, hotPink, red, orange, yellow,
  white, violet, gold, black, aqua, lightGray, darkGray,
  salmon, forest, teal, navy, indigo, plum, maroon, rust, olive, chartreuse, vermillion,
  chocolate, tan, moss, jade, steel, grape, berry, crimson, emerald, cobalt,
  mint, periwinkle, cream, lavender, turquoise, espresso, latte, lilac, coral, slate, midnight, blush, iris,
  blood, oxblood, wine, rosewood, sienna, mahogany, terracotta, chestnut, walnut, peach, apricot, cedar, bronze, sepia, khaki, umber, coffee,
  buttercream, champagne, honeydew, pistachio, seafoamLight, aquamarine,
  juniper, pine, spruce, hunterGreen, darkGreen, darkTeal, deepTeal,
  babyBlue, sapphire, cerulean, denim, prussian, cornflower, cadet, oxford,
  silver, royalPurple, eggplant, charcoal, amethyst, wisteria, dustyPurple, orchid, mauve, mulberry, plumDark, gray, magentaDark, burgundy,
  neonGreen, skyLight,
};

// By index lookup
export const byIndex: Record<number, ColorInfo> = {};
for (let i = 0; i <= 106; i++) {
  const color = makeColor(i);
  if (color) byIndex[i] = color;
}

// Default export
export default all;
