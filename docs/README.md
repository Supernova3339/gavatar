# Gavatar Documentation

Welcome to the Gavatar documentation - the Geometry Dash avatar provider package.

## Contents

### Guides

- **[Getting Started](./guides/getting-started.md)** - Installation and basic usage
- **[Player Profiles](./guides/player-profiles.md)** - Fetching and using player data
- **[Batch Rendering](./guides/batch-rendering.md)** - Rendering multiple icons efficiently
- **[Colors](./guides/colors.md)** - Working with GD's 107 colors

### API Reference

- **[Full API Documentation](./api/index.html)** - Generated TypeDoc reference

### Examples

- **[Vanilla JavaScript](./examples/vanilla/)** - Plain HTML/JS example
- **[React Components](./examples/react/)** - React integration with hooks

## Quick Links

| Class | Description |
|-------|-------------|
| [GDClient](./api/classes/GDClient.html) | Fetch player data from GD servers |
| [Player](./api/classes/Player.html) | Player profile with avatar data |
| [IconRenderer](./api/classes/IconRenderer.html) | Render icons to canvas |

## Installation

```bash
npm install gavatar pixi.js
```

## Basic Usage

```typescript
import { getAvatar, renderIcon } from 'gavatar';
import * as PIXI from 'pixi.js';

// Get a player's avatar
const avatar = await getAvatar('RobTop');

// Render it
const canvas = await renderIcon(PIXI, {
  form: 'cube',
  iconID: avatar.iconID,
  col1: avatar.col1,
  col2: avatar.col2,
  glow: avatar.glow
}, { assetsPath: '/assets' });
```

## Building the Docs

```bash
# Generate API documentation
npm run docs

# Watch mode
npm run docs:watch
```

The API documentation will be generated in `docs/api/`.
