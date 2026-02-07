---
title: Colors
group: Guides
---

# Colors

Geometry Dash has 107 built-in colors (indices 0-106). Gavatar provides named exports, index lookups, and conversion utilities for all of them.

## Named Color Imports

Import colors directly by name from `gavatar/colors`:

```typescript
import { lime, cyan, white, red, blue } from 'gavatar/colors';

console.log(lime);
// { index: 0, r: 125, g: 255, b: 0, hex: '#7dff00', decimal: 8257280 }

console.log(cyan.hex);   // '#00ffff'
console.log(red.r);      // 255
console.log(white.index); // 12
```

Each color is a `ColorInfo` object:

```typescript
interface ColorInfo {
  index: number;   // GD color index (0-106)
  r: number;       // red (0-255)
  g: number;       // green (0-255)
  b: number;       // blue (0-255)
  hex: string;     // e.g. '#7dff00'
  decimal: number; // e.g. 8257280
}
```

## Import All Colors

```typescript
import colors from 'gavatar/colors';
// or: import { all } from 'gavatar/colors';

console.log(colors.lime.hex);    // '#7dff00'
console.log(colors.cyan.index);  // 3
```

## Lookup by Index

```typescript
import { byIndex } from 'gavatar/colors';

const color = byIndex[0];   // lime
const color2 = byIndex[3];  // cyan
const color3 = byIndex[12]; // white
```

## Color Utilities

Gavatar exports utility functions for working with GD color indices, hex strings, RGB objects, and decimals.

### Index-Based Lookups

```typescript
import { getColorRGB, colorIndexToHex, colorIndexToDecimal } from 'gavatar';

getColorRGB(0);           // { r: 125, g: 255, b: 0 }
colorIndexToHex(3);       // '#00ffff'
colorIndexToDecimal(0);   // 8257280
```

### Parsing Any Color Format

`parseIconColor` accepts a GD index, hex string, decimal, or RGB object and returns a decimal number:

```typescript
import { parseIconColor } from 'gavatar';

parseIconColor(0);                         // 8257280 (from GD index)
parseIconColor('#ff0000');                 // 16711680 (from hex)
parseIconColor(0xff0000);                  // 16711680 (from decimal)
parseIconColor({ r: 255, g: 0, b: 0 });   // 16711680 (from RGB)
```

### Format Conversion

```typescript
import {
  rgbToDecimal,
  decimalToRGB,
  hexToDecimal,
  decimalToHex
} from 'gavatar';

rgbToDecimal({ r: 255, g: 0, b: 0 });  // 16711680
decimalToRGB(0xff0000);                 // { r: 255, g: 0, b: 0 }
hexToDecimal('#ff0000');                // 16711680
decimalToHex(16711680);                 // '#ff0000'
```

### Querying the Color Table

```typescript
import { getAllColors, getColorCount } from 'gavatar';

const colors = getAllColors();  // Array<ColorInfo> (107 items)
getColorCount();               // 107
```

### Glow Color

In GD 2.2+, glow color can differ from col1/col2:

```typescript
import { getGlowColor } from 'gavatar';

// Determine glow color from raw player color data
const glowDecimal = getGlowColor({ col1: 0, col2: 3, col3: 15 });
```

## Using Colors with Rendering

Colors can be used anywhere a `ColorValue` is accepted:

```typescript
import { renderIcon } from 'gavatar';
import { lime, cyan } from 'gavatar/colors';
import * as PIXI from 'pixi.js';

// By index
await renderIcon(PIXI, { form: 'cube', iconID: 1, col1: 0, col2: 3 });

// By hex string
await renderIcon(PIXI, { form: 'cube', iconID: 1, col1: '#7dff00', col2: '#00ffff' });

// By RGB object
await renderIcon(PIXI, { form: 'cube', iconID: 1, col1: lime, col2: cyan });
```

## Color Palette

See the interactive [Color Palette](../color-palette.html) page for a visual reference of all 107 colors with search, hex/RGB values, and copy-to-clipboard.

---

*Color names were generated with AI assistance. Manually naming 107 colors would be unreasonable.*
