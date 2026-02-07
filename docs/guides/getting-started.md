---
title: Getting Started
group: Guides
---

# Getting Started

## Installation

```bash
npm install gavatar pixi.js
```

`pixi.js` is a peer dependency required for rendering icons to canvas.

## Quick Start

### Fetch a Player's Avatar

```typescript
import { getAvatar } from 'gavatar';

const avatar = await getAvatar('RobTop');
// => { form: 'cube', iconID: 5, col1: 0, col2: 3, glow: true, col1RGB: { r: 125, g: 255, b: 0 }, col2RGB: { r: 0, g: 255, b: 255 } }
```

Or use JavaScript:

```javascript
const { getAvatar } = require('gavatar');

const avatar = await getAvatar('RobTop');
```

### Render an Icon to Canvas

```typescript
import { renderIcon } from 'gavatar';
import * as PIXI from 'pixi.js';

const canvas = await renderIcon(PIXI, {
  form: 'cube',
  iconID: 1,
  col1: 0,     // lime
  col2: 3,     // cyan
  glow: true,
  size: 200
}, {
  assetsPath: '/path/to/assets'
});

document.body.appendChild(canvas);
```

### Fetch and Render in One Step

```typescript
import { getAvatar, renderIcon } from 'gavatar';
import * as PIXI from 'pixi.js';

const avatar = await getAvatar('RobTop', 'cube');

const canvas = await renderIcon(PIXI, {
  form: avatar.form,
  iconID: avatar.iconID,
  col1: avatar.col1,
  col2: avatar.col2,
  glow: avatar.glow,
  glowColor: avatar.glowColor,
  size: 200
}, { assetsPath: '/assets' });
```

## Sub-Path Imports

Gavatar provides focused sub-path imports for tree-shaking:

| Import | What you get |
|--------|-------------|
| `gavatar` | Everything (client, renderer, colors, utils) |
| `gavatar/client` | `GDClient`, `Player`, `getPlayer`, `getAvatar`, `getAllAvatars` |
| `gavatar/renderer` | `IconRenderer`, `Icon`, `IconPart`, `IconLayer` |
| `gavatar/colors` | 107 named color exports (`lime`, `cyan`, `white`, etc.) |
| `gavatar/utils` | Color & icon utility functions |

## Color Formats

Colors can be specified in multiple formats anywhere a `ColorValue` is accepted:

- **GD index**: `0` (lime), `3` (cyan), `12` (white)
- **Hex string**: `'#ff0000'` or `'ff0000'`
- **Decimal**: `0xff0000`
- **RGB object**: `{ r: 255, g: 0, b: 0 }`

```typescript
import { lime, cyan } from 'gavatar/colors';

console.log(lime);
// { index: 0, r: 125, g: 255, b: 0, hex: '#7dff00', decimal: 8257280 }
```

## Supported Icon Forms

All 9 Geometry Dash icon forms are supported:

`cube` (or `icon`), `ship`, `ball`, `ufo`, `wave`, `robot`, `spider`, `swing`, `jetpack`

## Next Steps

- [Player Profiles](./player-profiles.md) - Full player data, caching, and GDPS support
- [Batch Rendering](./batch-rendering.md) - Render multiple icons at once
- [Colors](./colors.md) - Named colors, lookups, and conversion utilities
