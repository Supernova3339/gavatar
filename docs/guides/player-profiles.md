---
title: Player Profiles
group: Guides
---

# Player Profiles

## GDClient

Use `GDClient` for full control over player data fetching, caching, and server configuration.

```typescript
import { GDClient } from 'gavatar/client';

const client = new GDClient();

// Fetch by username
const player = await client.getPlayer('RobTop');

// Fetch by account ID
const player2 = await client.getPlayer(71);
```

### Client Options

```typescript
const client = new GDClient({
  endpoint: 'https://www.boomlings.com/database',  // default GD server
  cache: true,           // enable profile caching (default: true)
  cacheTTL: 300000       // cache TTL in ms (default: 5 minutes)
});
```

### Client Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `getPlayer(id)` | `Promise<Player>` | Fetch player by username or account ID |
| `getAvatar(id, form?)` | `Promise<Avatar>` | Get avatar data for a specific form |
| `getAllAvatars(id)` | `Promise<AvatarSet>` | Get all 9 form avatars at once |
| `clearCache()` | `void` | Clear the player data cache |

## Standalone Functions

For quick one-off fetches without creating a client:

```typescript
import { getPlayer, getAvatar, getAllAvatars } from 'gavatar';

const player = await getPlayer('RobTop');
const avatar = await getAvatar('RobTop', 'cube');
const allAvatars = await getAllAvatars('RobTop');
```

## Player Properties

The `Player` class provides access to all player data returned by GD servers.

### Profile

```typescript
player.username     // 'RobTop'
player.accountID    // 71
player.playerID     // 16
```

### Stats

```typescript
player.stars
player.moons
player.demons
player.diamonds
player.coins        // secret coins
player.userCoins
player.cp           // creator points
player.rank         // global rank
```

### Icon IDs

```typescript
player.icon         // cube icon ID
player.ship         // ship icon ID
player.ball         // ball icon ID
player.ufo          // ufo icon ID
player.wave         // wave icon ID
player.robot        // robot icon ID
player.spider       // spider icon ID
player.swing        // swing icon ID
player.jetpack      // jetpack icon ID
player.trail        // trail ID
player.deathEffect  // death effect ID
player.displayIcon  // display icon number
```

### Colors

```typescript
player.col1         // primary color index (0-106)
player.col2         // secondary color index
player.col3         // glow/tertiary color index (2.2+)
player.glow         // whether glow is enabled
player.col1RGB      // { r, g, b }
player.col2RGB      // { r, g, b }
player.glowColorRGB // { r, g, b } (may be undefined)
```

## Player Methods

### Getting Icons

```typescript
// All icon IDs as an object
const icons = player.getIcons();
// { cube: 5, ship: 10, ball: 3, ufo: 1, wave: 2, robot: 7, spider: 4, swing: 1, jetpack: 1 }

// Single icon ID
const cubeID = player.getIcon('cube');  // 5

// Display icon form
const displayForm = player.getDisplayIconForm();  // 'cube'
```

### Getting Avatars

```typescript
// Avatar data for one form
const avatar = player.getAvatar('cube');
// { form: 'cube', iconID: 5, col1: 0, col2: 3, glow: true, col1RGB: {...}, col2RGB: {...} }

// All 9 forms
const allAvatars = player.getAllAvatars();
// { username, accountID, playerID, col1, col2, glow, displayIcon, avatars: { cube: {...}, ship: {...}, ... } }
```

### Getting Render Data

`getRenderData()` returns a flat object ready to pass to `IconRenderer`:

```typescript
const renderData = player.getRenderData();
// Contains all icon IDs, colors, and glow settings in one object
```

## Custom Servers (GDPS)

Connect to Geometry Dash private servers:

```typescript
const client = new GDClient({
  endpoint: 'https://my-gdps.com/database'
});

const player = await client.getPlayer('SomePlayer');
```

## Caching

The client caches player lookups by default. Cache behavior:

```typescript
const client = new GDClient({
  cache: true,        // default
  cacheTTL: 300000    // 5 minutes default
});

// Subsequent calls for the same player hit the cache
await client.getPlayer('RobTop'); // fetches from GD servers
await client.getPlayer('RobTop'); // returns cached data

// Clear when needed
client.clearCache();
```
