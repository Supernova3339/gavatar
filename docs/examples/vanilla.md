---
title: Vanilla JavaScript Example
group: Examples
---

# Vanilla JavaScript Example

A complete HTML + JavaScript example: search for a player, fetch their profile, and render all 9 icon forms.

## Live Demo

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Gavatar Demo</title>
  <style>
    * { box-sizing: border-box; margin: 0; }
    body { font-family: system-ui, sans-serif; background: #1a1a2e; color: #eee; padding: 2rem; }
    h1 { margin-bottom: 1rem; }
    .search-box { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
    .search-box input {
      padding: 0.5rem 0.75rem; border: 1px solid #333; border-radius: 6px;
      background: #16213e; color: #eee; font-size: 1rem; flex: 1; max-width: 300px;
    }
    .search-box button {
      padding: 0.5rem 1.25rem; border: none; border-radius: 6px;
      background: #7dff00; color: #000; font-weight: 700; cursor: pointer;
    }
    .icons-grid { display: flex; flex-wrap: wrap; gap: 1rem; }
    .icon-card {
      display: flex; flex-direction: column; align-items: center; gap: 0.4rem;
      padding: 0.75rem; border-radius: 8px; background: rgba(255,255,255,0.05);
    }
    .icon-card span { font-size: 0.8rem; opacity: 0.6; text-transform: capitalize; }
    #status { margin-bottom: 1rem; font-size: 0.9rem; opacity: 0.7; }
  </style>
</head>
<body>
  <h1>Gavatar Demo</h1>
  <div class="search-box">
    <input type="text" id="username" placeholder="GD username..." value="RobTop">
    <button id="search">Search</button>
  </div>
  <div id="status"></div>
  <div class="icons-grid" id="grid"></div>

  <script type="module">
    import { GDClient, renderPlayerIcons } from 'gavatar';
    import * as PIXI from 'pixi.js';

    const client = new GDClient();
    const forms = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'];

    async function search() {
      const username = document.getElementById('username').value.trim();
      if (!username) return;

      const status = document.getElementById('status');
      const grid = document.getElementById('grid');

      status.textContent = 'Fetching...';
      grid.innerHTML = '';

      try {
        const player = await client.getPlayer(username);
        const result = await renderPlayerIcons(PIXI, player, {
          assetsPath: '/assets',
          size: 150
        });

        status.textContent = `${player.username} — ${player.stars.toLocaleString()} stars, ${player.demons} demons`;

        for (const form of forms) {
          const canvas = result.icons[form];
          if (!canvas) continue;

          const card = document.createElement('div');
          card.className = 'icon-card';
          card.appendChild(canvas);
          const label = document.createElement('span');
          label.textContent = form;
          card.appendChild(label);
          grid.appendChild(card);
        }
      } catch (err) {
        status.textContent = 'Error: ' + err.message;
      }
    }

    document.getElementById('search').addEventListener('click', search);
    document.getElementById('username').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') search();
    });
  </script>
</body>
</html>
```

## How It Works

1. **Create a `GDClient`** to fetch player data from GD servers (with built-in caching)
2. **Call `renderPlayerIcons`** which fetches the player (if given a username/ID) and renders all icon forms using PIXI.js
3. **Access `result.icons`** to get `HTMLCanvasElement` for each form, or `result.dataURLs` for base64 PNGs
4. The `renderPlayerIcons` function accepts a username string, account ID number, or an existing `Player` object

## Using Without Bundler

If you're not using a bundler, load PIXI.js from a CDN and gavatar from a local build:

```html
<script src="https://cdn.jsdelivr.net/npm/pixi.js@7/dist/pixi.min.js"></script>
<script type="module">
  // PIXI is available globally from the CDN script
  import { renderIcon } from './path/to/gavatar/dist/index.mjs';

  const canvas = await renderIcon(PIXI, {
    form: 'cube',
    iconID: 1,
    col1: 0,
    col2: 3,
    glow: true,
    size: 200
  }, { assetsPath: '/assets' });

  document.body.appendChild(canvas);
</script>
```
