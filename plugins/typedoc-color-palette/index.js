// typedoc-color-palette
// Generates an interactive color palette page for all 107 GD colors
// Parses color names directly from source + colors.json - no hardcoded mappings anymore! ( why did I do that )
import { RendererEvent } from 'typedoc';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

function findFile(...candidates) {
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

function parseColorExports(source) {
  const entries = [];
  const groups = [];
  let currentGroup = null;

  for (const line of source.split('\n')) {
    const groupMatch = line.match(/^\/\/\s*(.+?)\s*\(\d+-\d+\)/);
    if (groupMatch) {
      currentGroup = { name: groupMatch[1].trim(), colors: [] };
      groups.push(currentGroup);
    }
    const exportMatch = line.match(/^export\s+const\s+(\w+)\s*=\s*makeColor\((\d+)\)/);
    if (exportMatch) {
      const entry = { name: exportMatch[1], index: parseInt(exportMatch[2]) };
      entries.push(entry);
      if (currentGroup) currentGroup.colors.push(entry);
    }
  }

  if (groups.length === 0 && entries.length > 0) {
    groups.push({ name: 'All Colors', colors: entries });
  }
  return { entries, groups };
}

function toHex(r, g, b) {
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function luminance(r, g, b) {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function generatePage(colorData, colorExports, outDir) {
  const { groups } = colorExports;
  const swatches = [];

  for (const group of groups) {
    swatches.push(`
      <div class="cp-group">
        <div class="cp-group-header">
          <h3 class="cp-group-title">${group.name}</h3>
          <span class="cp-group-desc">${group.colors.length} colors</span>
        </div>
        <div class="cp-grid">`);

    for (const { name, index } of group.colors) {
      const c = colorData[String(index)];
      if (!c) continue;
      const hex = toHex(c.r, c.g, c.b);
      const lum = luminance(c.r, c.g, c.b);
      const textColor = lum > 0.5 ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.95)';
      const btnBg = lum > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)';
      const btnBorder = lum > 0.5 ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)';
      const importStr = `import { ${name} } from 'gavatar/colors';`;

      swatches.push(`
          <div class="cp-swatch" data-href="variables/colors.${name}.html"
             style="--swatch-bg:${hex};--swatch-text:${textColor};--swatch-btn-bg:${btnBg};--swatch-btn-border:${btnBorder}"
             data-name="${name}" data-hex="${hex}" data-index="${index}"
             data-rgb="rgb(${c.r}, ${c.g}, ${c.b})"
             data-import="${importStr.replace(/"/g, '&quot;')}">
            <div class="cp-swatch-top">
              <span class="cp-swatch-name">${name}</span>
              <span class="cp-swatch-index">#${index}</span>
            </div>
            <div class="cp-swatch-bottom">
              <span class="cp-swatch-hex">${hex}</span>
              <div class="cp-swatch-actions">
                <button type="button" class="cp-copy-btn" data-field="hex" title="Copy hex">HEX</button>
                <button type="button" class="cp-copy-btn" data-field="rgb" title="Copy RGB">RGB</button>
                <button type="button" class="cp-copy-btn" data-field="import" title="Copy import">Import</button>
              </div>
            </div>
            <div class="cp-toast">Copied!</div>
          </div>`);
    }
    swatches.push(`
        </div>
      </div>`);
  }

  const totalColors = colorExports.entries.length;
  const hasRhineai = existsSync(join(outDir, 'assets', 'rhineai-style.css'));

  return `<!DOCTYPE html>
<html class="default" lang="en" data-base="./">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Color Palette | Gavatar</title>
<link rel="stylesheet" href="assets/style.css"/>
<link rel="stylesheet" href="assets/highlight.css"/>
<script defer src="assets/main.js"></script>
<script async src="assets/icons.js" id="tsd-icons-script"></script>
<script async src="assets/search.js" id="tsd-search-script"></script>
<script async src="assets/navigation.js" id="tsd-nav-script"></script>
${hasRhineai ? '<link rel="stylesheet" href="assets/rhineai-style.css"/>' : ''}
<style>
  .cp-container { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }

  .cp-hero { text-align: center; padding: 2rem 0 1rem; }
  .cp-hero h1 { font-size: 1.8rem; margin: 0 0 0.4rem; }
  .cp-hero p { opacity: 0.6; margin: 0; font-size: 0.95rem; }

  .cp-toolbar {
    display: flex; align-items: center; gap: 0.75rem;
    margin: 1.5rem 0; flex-wrap: wrap; justify-content: center;
  }
  .cp-search {
    flex: 1; min-width: 200px; max-width: 360px;
    padding: 0.55rem 0.9rem;
    border: 1px solid rgba(128,128,128,0.25);
    border-radius: 8px;
    background: var(--color-background); color: var(--color-text);
    font-size: 0.9rem; outline: none; transition: border-color 0.15s;
  }
  .cp-search:focus { border-color: var(--color-accent, #7dff00); }
  .cp-search::placeholder { opacity: 0.4; }
  .cp-stats { font-size: 0.8rem; opacity: 0.5; white-space: nowrap; }

  .cp-group { margin-bottom: 1.5rem; }
  .cp-group-header {
    display: flex; align-items: baseline; gap: 0.75rem;
    margin-bottom: 0.75rem; padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(128,128,128,0.15);
  }
  .cp-group-title { margin: 0; font-size: 1rem; font-weight: 700; }
  .cp-group-desc { font-size: 0.8rem; opacity: 0.45; }
  .cp-group.cp-group-hidden { display: none; }

  .cp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
    gap: 0.5rem;
  }

  .cp-swatch {
    position: relative; display: flex; flex-direction: column;
    justify-content: space-between;
    background: var(--swatch-bg); color: var(--swatch-text);
    border-radius: 8px; padding: 0.65rem 0.7rem; min-height: 85px;
    transition: transform 0.12s, box-shadow 0.12s;
    border: 1px solid rgba(128,128,128,0.1); cursor: pointer;
  }
  .cp-swatch:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.25);
    z-index: 1;
  }
  .cp-swatch.cp-hidden { display: none; }

  .cp-swatch-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .cp-swatch-name { font-weight: 700; font-size: 0.85rem; line-height: 1.2; }
  .cp-swatch-index { font-size: 0.7rem; opacity: 0.5; font-variant-numeric: tabular-nums; }

  .cp-swatch-bottom { display: flex; justify-content: space-between; align-items: flex-end; margin-top: auto; }
  .cp-swatch-hex {
    font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;
    font-size: 0.75rem; opacity: 0.7;
  }

  .cp-swatch-actions { display: flex; gap: 0.25rem; }
  .cp-copy-btn {
    padding: 0.2rem 0.4rem;
    border: 1px solid var(--swatch-btn-border);
    border-radius: 3px;
    background: var(--swatch-btn-bg);
    color: inherit;
    font-size: 0.6rem; font-weight: 700; cursor: pointer;
    opacity: 0; transition: opacity 0.12s;
    text-transform: uppercase; letter-spacing: 0.03em;
    font-family: ui-monospace, 'Cascadia Code', monospace;
    line-height: 1.4;
  }
  .cp-swatch:hover .cp-copy-btn { opacity: 0.7; }
  .cp-copy-btn:hover { opacity: 1 !important; }

  .cp-toast {
    position: absolute; top: 0.4rem; right: 0.5rem;
    padding: 0.2rem 0.5rem; border-radius: 4px;
    background: rgba(0,0,0,0.75); color: #fff;
    font-size: 0.7rem; font-weight: 600;
    opacity: 0; transform: translateY(-3px);
    transition: opacity 0.15s, transform 0.15s;
    pointer-events: none;
  }
  .cp-toast.cp-show { opacity: 1; transform: translateY(0); }
</style>
</head>
<body>
<script>document.documentElement.dataset.theme = localStorage.getItem("tsd-theme") || "os";document.body.style.display="none";setTimeout(() => window.app?app.showPage():document.body.style.removeProperty("display"),500)</script>

<header class="tsd-page-toolbar">
  <div class="tsd-toolbar-contents container">
    <a href="index.html" class="title">Gavatar - Geometry Dash Avatar Provider</a>
    <div id="tsd-toolbar-links">
      <a href="color-palette.html">Colors</a>
      <a href="https://github.com/Supernova3339/gavatar">GitHub</a>
    </div>
    <button id="tsd-search-trigger" class="tsd-widget" aria-label="Search">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><use href="assets/icons.svg#icon-search"></use></svg>
    </button>
    <dialog id="tsd-search" aria-label="Search">
      <input role="combobox" id="tsd-search-input" aria-controls="tsd-search-results" aria-autocomplete="list" aria-expanded="true" autocapitalize="off" autocomplete="off" placeholder="Search the docs" maxLength="100"/>
      <ul role="listbox" id="tsd-search-results"></ul>
      <div id="tsd-search-status" aria-live="polite" aria-atomic="true"><div>Preparing search index...</div></div>
    </dialog>
  </div>
</header>

<div class="container container-main">
<div class="col-content">
<div class="cp-container">
  <div class="cp-hero">
    <h1>GD Color Palette</h1>
    <p>All ${totalColors} Geometry Dash colors. Click a swatch to view its API docs, or use the buttons to copy values.</p>
  </div>

  <div class="cp-toolbar">
    <input type="text" class="cp-search" id="cpSearch" placeholder="Search by name, hex, or index..." autocomplete="off" spellcheck="false" />
    <span class="cp-stats" id="cpStats">${totalColors} colors</span>
  </div>

  <div id="cpPalette">
    ${swatches.join('\n')}
  </div>
</div>
</div>
</div>

<footer></footer>
<div class="overlay"></div>

<script>
(function() {
  var palette = document.getElementById('cpPalette');
  var search = document.getElementById('cpSearch');
  var stats = document.getElementById('cpStats');
  var swatches = document.querySelectorAll('.cp-swatch');
  var groups = document.querySelectorAll('.cp-group');

  // Search filter
  search.addEventListener('input', function() {
    var q = this.value.toLowerCase().trim();
    var visible = 0;
    swatches.forEach(function(s) {
      var match = !q
        || s.dataset.name.toLowerCase().indexOf(q) !== -1
        || s.dataset.hex.toLowerCase().indexOf(q) !== -1
        || s.dataset.index === q;
      s.classList.toggle('cp-hidden', !match);
      if (match) visible++;
    });
    groups.forEach(function(g) {
      g.classList.toggle('cp-group-hidden', !g.querySelector('.cp-swatch:not(.cp-hidden)'));
    });
    stats.textContent = visible + ' color' + (visible !== 1 ? 's' : '');
  });

  // Copy helper
  function showToast(swatch, msg) {
    var toast = swatch.querySelector('.cp-toast');
    toast.textContent = msg || 'Copied!';
    toast.classList.add('cp-show');
    setTimeout(function() { toast.classList.remove('cp-show'); }, 1000);
  }

  function doCopy(text, swatch) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function() {
        showToast(swatch);
      }, function() {
        fallbackCopy(text, swatch);
      });
    } else {
      fallbackCopy(text, swatch);
    }
  }

  function fallbackCopy(text, swatch) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(swatch);
    } catch(e) {
      showToast(swatch, 'Failed');
    }
    document.body.removeChild(ta);
  }

  // Delegated click handler on palette
  palette.addEventListener('click', function(e) {
    // If a copy button was clicked, copy and stop
    var btn = e.target.closest('.cp-copy-btn');
    if (btn) {
      e.stopPropagation();
      var swatch = btn.closest('.cp-swatch');
      var field = btn.getAttribute('data-field');
      var text = swatch.dataset[field] || '';
      doCopy(text, swatch);
      return;
    }

    // Otherwise, navigate to the color's API page
    var swatch = e.target.closest('.cp-swatch');
    if (swatch && swatch.dataset.href) {
      window.location.href = swatch.dataset.href;
    }
  });
})();
</script>
</body>
</html>`;
}

export function load(app) {
  app.renderer.on(RendererEvent.END, (event) => {
    const cwd = process.cwd();
    const colorsJsonPath = findFile(
      join(cwd, 'src', 'data', 'colors.json'),
      join(cwd, 'data', 'colors.json'),
    );
    const colorsSourcePath = findFile(
      join(cwd, 'src', 'colors', 'index.ts'),
      join(cwd, 'src', 'colors', 'index.js'),
    );

    if (!colorsJsonPath || !colorsSourcePath) {
      app.logger.warn('[color-palette] Could not find colors data/source, skipping');
      return;
    }

    const colorData = JSON.parse(readFileSync(colorsJsonPath, 'utf-8'));
    const colorSource = readFileSync(colorsSourcePath, 'utf-8');
    const colorExports = parseColorExports(colorSource);

    if (colorExports.entries.length === 0) {
      app.logger.warn('[color-palette] No color exports found, skipping');
      return;
    }

    const outDir = event.outputDirectory;
    writeFileSync(join(outDir, 'color-palette.html'), generatePage(colorData, colorExports, outDir), 'utf-8');
    app.logger.info(`[color-palette] Generated color-palette.html (${colorExports.entries.length} colors, ${colorExports.groups.length} groups)`);
  });
}
