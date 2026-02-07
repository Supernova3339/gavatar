// typedoc-version-badge
// 1. Replaces the "- v1.0.0" suffix in titles with a styled badge (including sidebar)
// 2. Injects color swatches on individual color variable pages
// All data is parsed from source files at build time - no hardcoded mappings
import { JSX } from 'typedoc';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

function findFile(...candidates) {
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

/**
 * Parse color exports from source: `export const lime = makeColor(0)!;`
 * Returns { index: name } mapping
 */
function parseColorMap(source) {
  const map = {};
  for (const line of source.split('\n')) {
    const m = line.match(/^export\s+const\s+(\w+)\s*=\s*makeColor\((\d+)\)/);
    if (m) map[m[2]] = m[1];
  }
  return map;
}

// Load data at plugin init time
const cwd = process.cwd();

const colorsJsonPath = findFile(
  join(cwd, 'src', 'data', 'colors.json'),
  join(cwd, 'data', 'colors.json'),
);
const colorsSourcePath = findFile(
  join(cwd, 'src', 'colors', 'index.ts'),
  join(cwd, 'src', 'colors', 'index.js'),
);

let colorsJSON = '{}';
let colorNamesJSON = '{}';

if (colorsJsonPath) {
  colorsJSON = readFileSync(colorsJsonPath, 'utf-8');
}
if (colorsSourcePath) {
  const colorMap = parseColorMap(readFileSync(colorsSourcePath, 'utf-8'));
  colorNamesJSON = JSON.stringify(colorMap);
}

const CSS = `
.tsd-version-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.15em 0.5em;
  margin-left: 0.5em;
  font-size: 0.55em;
  font-weight: 600;
  line-height: 1;
  border-radius: 6px;
  background: var(--color-accent);
  color: var(--color-background);
  vertical-align: middle;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}

.gd-color-preview {
  display: flex;
  gap: 1.25rem;
  margin: 1.5rem 0;
  padding: 1.25rem;
  border-radius: 12px;
  background: var(--color-background-secondary, rgba(128,128,128,0.08));
  border: 1px solid rgba(128,128,128,0.15);
}
@media (max-width: 600px) {
  .gd-color-preview { flex-direction: column; align-items: stretch; }
}
.gd-color-swatch {
  width: 100px;
  height: 100px;
  border-radius: 12px;
  flex-shrink: 0;
  border: 1px solid rgba(128,128,128,0.2);
  box-shadow: 0 2px 12px rgba(0,0,0,0.18);
}
.gd-color-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.gd-color-values {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-bottom: 0.5rem;
}
.gd-color-val {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.gd-color-label {
  font-weight: 600;
  font-size: 0.75rem;
  opacity: 0.5;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.gd-color-val code {
  font-size: 0.85rem;
  padding: 0.15em 0.45em;
  border-radius: 4px;
  background: rgba(128,128,128,0.1);
  cursor: pointer;
  transition: background 0.15s;
  font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;
}
.gd-color-val code:hover { background: rgba(128,128,128,0.2); }
.gd-color-val code:active {
  background: var(--color-accent);
  color: var(--color-background);
}

.gd-code-block {
  margin-top: 0.25rem;
  border-radius: 8px;
  border: 1px solid rgba(128,128,128,0.15);
  overflow: hidden;
}
.gd-code-tabs {
  display: flex;
  background: rgba(128,128,128,0.06);
  border-bottom: 1px solid rgba(128,128,128,0.12);
}
.gd-code-tab {
  padding: 0.35rem 0.9rem;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: none;
  color: var(--color-text);
  opacity: 0.5;
  transition: opacity 0.15s, background 0.15s;
  border-bottom: 2px solid transparent;
  font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;
}
.gd-code-tab:hover { opacity: 0.8; }
.gd-code-tab.active {
  opacity: 1;
  border-bottom-color: var(--color-accent, #7dff00);
  background: rgba(128,128,128,0.04);
}
.gd-code-content {
  position: relative;
  padding: 0.6rem 0.8rem;
  font-size: 0.82rem;
  font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace;
  line-height: 1.5;
  background: var(--code-background, rgba(0,0,0,0.03));
}
.gd-code-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}
.gd-code-content .gd-copy-code {
  position: absolute;
  top: 0.4rem;
  right: 0.5rem;
  padding: 0.2rem 0.5rem;
  font-size: 0.65rem;
  font-weight: 700;
  border: 1px solid rgba(128,128,128,0.2);
  border-radius: 4px;
  background: rgba(128,128,128,0.08);
  color: var(--color-text);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s;
  text-transform: uppercase;
  font-family: ui-monospace, 'Cascadia Code', monospace;
}
.gd-code-block:hover .gd-copy-code { opacity: 0.6; }
.gd-copy-code:hover { opacity: 1 !important; }

.gd-color-toast {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: var(--color-accent, #7dff00);
  color: var(--color-background, #000);
  font-size: 0.8rem;
  font-weight: 600;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.2s, transform 0.2s;
  pointer-events: none;
  z-index: 1000;
}
.gd-color-toast.show { opacity: 1; transform: translateY(0); }
`;

const JS = `
(function() {
  var GD_COLORS = ${colorsJSON};
  var COLOR_NAMES = ${colorNamesJSON};
  var NAME_TO_INDEX = {};
  for (var k in COLOR_NAMES) NAME_TO_INDEX[COLOR_NAMES[k]] = parseInt(k);

  function toHex(r, g, b) {
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // Toast element for copy feedback
  var toast = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'gd-color-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg || 'Copied!';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { toast.classList.remove('show'); }, 1200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function() {
        showToast();
      }, function() { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(); }
    catch(e) { showToast('Failed'); }
    document.body.removeChild(ta);
  }

  function addVersionBadges() {
    var titles = document.querySelectorAll('.tsd-page-title h1, a.title, .site-menu .tsd-navigation > a, .col-sidebar .tsd-navigation > a');
    titles.forEach(function(el) {
      if (el.querySelector('.tsd-version-badge')) return;
      var text = null;
      var onlyText = true;
      for (var i = 0; i < el.childNodes.length; i++) {
        if (el.childNodes[i].nodeType !== 3) { onlyText = false; break; }
      }
      if (onlyText) text = el.textContent;
      if (!text) return;

      var match = text.match(/^(.+?)\\s*-\\s*v(\\S+)$/);
      if (match) {
        el.textContent = '';
        el.appendChild(document.createTextNode(match[1]));
        var badge = document.createElement('span');
        badge.className = 'tsd-version-badge';
        badge.textContent = 'v' + match[2];
        el.appendChild(badge);
      }
    });
  }

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // Syntax highlight helpers using TypeDoc's hl-* classes
  // hl-0: keyword (import/from/const/await/as)
  // hl-1: punctuation/default
  // hl-2: variable/property
  // hl-3: string
  // hl-4: declaration keyword (const)
  // hl-5: comment
  // hl-6: const binding name
  // hl-7: function call
  // hl-8: number
  // hl-9: type name
  function h(cls, text) { return '<span class="hl-' + cls + '">' + esc(text) + '</span>'; }

  function hlTsCode(name, r, g, b) {
    return h(0,'import') + h(1,' { ') + h(2,name) + h(1,' } ') + h(0,'from') + h(1,' ') + h(3,"'gavatar/colors'") + h(1,';') +
      '<br/><br/>' +
      h(4,'const') + h(1,' ') + h(6,'color') + h(1,': ') + h(9,'GDColor') + h(1,' = ') + h(2,name) + h(1,';') +
      '<br/>' +
      h(2,'console') + h(1,'.') + h(7,'log') + h(1,'(') + h(2,'color') + h(1,'.') + h(2,'r') + h(1,', ') + h(2,'color') + h(1,'.') + h(2,'g') + h(1,', ') + h(2,'color') + h(1,'.') + h(2,'b') + h(1,'); ') + h(5,'// ' + r + ', ' + g + ', ' + b);
  }

  function hlJsCode(name, r, g, b) {
    return h(4,'const') + h(1,' { ') + h(6,name) + h(1,' } = ') + h(7,'require') + h(1,'(') + h(3,"'gavatar/colors'") + h(1,');') +
      '<br/><br/>' +
      h(4,'const') + h(1,' ') + h(6,'color') + h(1,' = ') + h(2,name) + h(1,';') +
      '<br/>' +
      h(2,'console') + h(1,'.') + h(7,'log') + h(1,'(') + h(2,'color') + h(1,'.') + h(2,'r') + h(1,', ') + h(2,'color') + h(1,'.') + h(2,'g') + h(1,', ') + h(2,'color') + h(1,'.') + h(2,'b') + h(1,'); ') + h(5,'// ' + r + ', ' + g + ', ' + b);
  }

  function addColorPreview() {
    if (document.querySelector('.gd-color-preview')) return;

    var crumbs = document.querySelectorAll('.tsd-breadcrumb li a');
    if (crumbs.length < 2) return;
    if (crumbs[0].textContent.trim() !== 'colors') return;

    var colorName = crumbs[crumbs.length - 1].textContent.trim();
    var colorIndex = NAME_TO_INDEX[colorName];
    if (colorIndex === undefined) return;

    var c = GD_COLORS[String(colorIndex)];
    if (!c) return;

    var hex = toHex(c.r, c.g, c.b);
    var decimal = (c.r << 16) | (c.g << 8) | c.b;

    // Plain text for copy-to-clipboard
    var tsPlain = "import { " + colorName + " } from 'gavatar/colors';\\n\\nconst color: GDColor = " + colorName + ";\\nconsole.log(color.r, color.g, color.b); // " + c.r + ", " + c.g + ", " + c.b;
    var jsPlain = "const { " + colorName + " } = require('gavatar/colors');\\n\\nconst color = " + colorName + ";\\nconsole.log(color.r, color.g, color.b); // " + c.r + ", " + c.g + ", " + c.b;

    // Syntax-highlighted HTML
    var tsHtml = hlTsCode(colorName, c.r, c.g, c.b);
    var jsHtml = hlJsCode(colorName, c.r, c.g, c.b);

    var container = document.createElement('div');
    container.className = 'gd-color-preview';
    container.innerHTML =
      '<div class="gd-color-swatch" style="background:' + hex + '"></div>' +
      '<div class="gd-color-info">' +
        '<div class="gd-color-values">' +
          '<div class="gd-color-val"><span class="gd-color-label">Index</span><code data-copy="' + colorIndex + '">' + colorIndex + '</code></div>' +
          '<div class="gd-color-val"><span class="gd-color-label">Hex</span><code data-copy="' + hex + '">' + hex + '</code></div>' +
          '<div class="gd-color-val"><span class="gd-color-label">RGB</span><code data-copy="rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')">rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')</code></div>' +
          '<div class="gd-color-val"><span class="gd-color-label">Decimal</span><code data-copy="' + decimal + '">' + decimal + '</code></div>' +
        '</div>' +
        '<div class="gd-code-block">' +
          '<div class="gd-code-tabs">' +
            '<button type="button" class="gd-code-tab active" data-lang="ts">TypeScript</button>' +
            '<button type="button" class="gd-code-tab" data-lang="js">JavaScript</button>' +
          '</div>' +
          '<div class="gd-code-content">' +
            '<pre class="gd-code-pre" data-ts-html="' + esc(tsHtml) + '" data-js-html="' + esc(jsHtml) + '" data-ts-plain="' + esc(tsPlain) + '" data-js-plain="' + esc(jsPlain) + '"><code class="typescript">' + tsHtml + '</code></pre>' +
            '<button type="button" class="gd-copy-code">Copy</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var sig = document.querySelector('.tsd-signature');
    if (sig && sig.parentNode) {
      sig.parentNode.insertBefore(container, sig.nextSibling);
    }

    var currentLang = 'ts';

    // Click-to-copy on value codes
    container.addEventListener('click', function(e) {
      var code = e.target.closest('code[data-copy]');
      if (code) {
        copyText(code.dataset.copy);
        return;
      }

      // Tab switching
      var tab = e.target.closest('.gd-code-tab');
      if (tab) {
        currentLang = tab.dataset.lang;
        container.querySelectorAll('.gd-code-tab').forEach(function(t) { t.classList.toggle('active', t === tab); });
        var pre = container.querySelector('.gd-code-pre');
        var codeEl = pre.querySelector('code');
        codeEl.innerHTML = currentLang === 'js' ? pre.dataset.jsHtml : pre.dataset.tsHtml;
        return;
      }

      // Copy code button
      var copyBtn = e.target.closest('.gd-copy-code');
      if (copyBtn) {
        var pre = container.querySelector('.gd-code-pre');
        var plain = currentLang === 'js' ? pre.dataset.jsPlain : pre.dataset.tsPlain;
        copyText(plain);
        return;
      }
    });
  }

  function fixColorPaletteLink() {
    var base = document.documentElement.dataset.base || './';
    var links = document.querySelectorAll('#tsd-toolbar-links a');
    links.forEach(function(a) {
      if (a.getAttribute('href') === 'color-palette.html') {
        a.setAttribute('href', base + 'color-palette.html');
      }
    });
  }

  function run() {
    addVersionBadges();
    addColorPreview();
    fixColorPaletteLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();
`;

export function load(app) {
  app.renderer.hooks.on('head.end', () => (
    JSX.createElement(JSX.Fragment, null,
      JSX.createElement('style', null, JSX.createElement(JSX.Raw, { html: CSS })),
      JSX.createElement('script', null, JSX.createElement(JSX.Raw, { html: JS }))
    )
  ));
}
