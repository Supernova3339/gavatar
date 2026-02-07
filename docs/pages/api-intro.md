# Gavatar API Reference

The complete API documentation for **Gavatar**, the Geometry Dash avatar provider package.

## Modules

| Module | Import | Description |
|--------|--------|-------------|
| **GDClient** | `gavatar` or `gavatar/client` | Fetch player profiles from GD servers |
| **IconRenderer** | `gavatar` or `gavatar/renderer` | Render icons to canvas/images |
| **Colors** | `gavatar/colors` | 107 named color constants |
| **Utils** | `gavatar` or `gavatar/utils` | Color conversion and icon utilities |

## Quick Start

```typescript
import { getAvatar, renderIcon } from 'gavatar';
import * as PIXI from 'pixi.js';

// Fetch a player's avatar
const avatar = await getAvatar('RobTop');

// Render their cube icon
const canvas = await renderIcon(PIXI, {
  form: 'cube',
  iconID: avatar.iconID,
  col1: avatar.col1,
  col2: avatar.col2,
  glow: avatar.glow
});
```

## Package Exports

```typescript
import { ... } from 'gavatar';           // Everything
import { ... } from 'gavatar/client';    // GDClient, Player, getPlayer, getAvatar
import { ... } from 'gavatar/renderer';  // IconRenderer, Icon, IconPart, IconLayer
import { ... } from 'gavatar/colors';    // Named color constants (lime, cyan, etc.)
import { ... } from 'gavatar/utils';     // Color + icon utility functions
```

## Guides

- **Getting Started** - Installation and basic usage
- **Player Profiles** - Fetching and using player data
- **Batch Rendering** - Rendering multiple icons efficiently
- **Colors** - Working with GD's 107 colors

## Examples

- **Vanilla JavaScript** - Plain HTML/JS integration
- **React Components** - React components and hooks
