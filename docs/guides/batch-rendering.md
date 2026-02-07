---
title: Batch Rendering
group: Guides
---

# Batch Rendering

## Convenience Functions

### renderIcon

Render a single icon without creating an `IconRenderer` instance:

```typescript
import { renderIcon } from 'gavatar';
import * as PIXI from 'pixi.js';

const canvas = await renderIcon(PIXI, {
  form: 'cube',
  iconID: 1,
  col1: 0,
  col2: 3,
  glow: true,
  size: 200
}, {
  assetsPath: '/assets'
});
```

### renderMultipleIcons

Render several forms with shared colors:

```typescript
import { renderMultipleIcons } from 'gavatar';
import * as PIXI from 'pixi.js';

const result = await renderMultipleIcons(PIXI, {
  forms: ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'],
  col1: 0,
  col2: 3,
  glow: true,
  size: 200,
  iconIDs: { cube: 5, ship: 10 }  // optional per-form icon IDs
}, {
  assetsPath: '/assets'
});

// Canvas elements
result.icons.cube;     // HTMLCanvasElement
result.icons.ship;     // HTMLCanvasElement

// Data URLs
result.dataURLs.cube;  // 'data:image/png;base64,...'
```

### renderPlayerIcons

Render all icons for a player by username, account ID, or Player object:

```typescript
import { renderPlayerIcons, getPlayer } from 'gavatar';
import * as PIXI from 'pixi.js';

// By username
const result = await renderPlayerIcons(PIXI, 'RobTop', {
  assetsPath: '/assets',
  size: 150
});

// By account ID
const result2 = await renderPlayerIcons(PIXI, 71, {
  assetsPath: '/assets'
});

// With an existing Player object
const player = await getPlayer('RobTop');
const result3 = await renderPlayerIcons(PIXI, player, {
  assetsPath: '/assets',
  forms: ['cube', 'ship', 'robot']  // only specific forms
});
```

### getIconDataURL / getIconBlob

Get icons as data URLs or Blobs directly:

```typescript
import { getIconDataURL, getIconBlob } from 'gavatar';
import * as PIXI from 'pixi.js';

const dataURL = await getIconDataURL(PIXI, {
  form: 'cube', iconID: 1, col1: 0, col2: 3
}, { assetsPath: '/assets' });

const blob = await getIconBlob(PIXI, {
  form: 'ship', iconID: 10, col1: 9, col2: 12
}, { assetsPath: '/assets' });
```

## IconRenderer Class

For rendering many icons, create an `IconRenderer` instance to share texture caches:

```typescript
import { IconRenderer } from 'gavatar/renderer';
import * as PIXI from 'pixi.js';

const renderer = new IconRenderer(PIXI, {
  assetsPath: '/assets',
  defaultSize: 200
});
```

### Rendering Methods

```typescript
// Render to canvas
const canvas = await renderer.render({
  form: 'robot',
  iconID: 5,
  col1: 0,
  col2: 12,
  glow: true,
  size: 300
});

// Render to data URL
const dataURL = await renderer.toDataURL({ form: 'cube', iconID: 1 });

// Render to Blob
const blob = await renderer.toBlob({ form: 'ship', iconID: 10 });

// Render multiple forms at once
const result = await renderer.renderMultiple({
  forms: ['cube', 'ship', 'ball'],
  col1: 0,
  col2: 3,
  glow: true
});

// Render from player data
const player = await getPlayer('RobTop');
const allIcons = await renderer.renderAvatarSet(player.getRenderData(), {
  size: 150,
  forms: ['cube', 'ship', 'robot']  // optional subset
});
```

### Preloading Textures

Preload textures for smoother rendering:

```typescript
await renderer.preload([
  { form: 'cube', id: 1 },
  { form: 'cube', id: 5 },
  { form: 'robot', id: 10 }
]);

// Now rendering is instant since textures are cached
const canvas = await renderer.render({ form: 'cube', iconID: 1 });
```

### Memory Management

Release cached textures when done:

```typescript
renderer.clearCache();
```

## Render Options Reference

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `form` | `FormName` | `'cube'` | Icon form |
| `iconID` | `number` | `1` | Icon ID |
| `col1` | `ColorValue` | `0` | Primary color |
| `col2` | `ColorValue` | `3` | Secondary color |
| `glow` | `boolean` | `false` | Enable glow |
| `glowColor` | `ColorValue` | - | Custom glow color (2.2+) |
| `size` | `number` | `200` | Canvas size in pixels |
