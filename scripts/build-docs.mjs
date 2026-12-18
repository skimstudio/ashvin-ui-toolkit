// Builds the docs site into docs/dist/index.html: one self-contained page with the web components,
// the catalog, every component's source in all four frameworks, and the styles each one uses.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { build } from 'esbuild';
import { COMPONENTS } from '../docs/src/catalog.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

execSync('node scripts/sync-styles.mjs', { cwd: root, stdio: 'inherit' });

/** Index of the brace that closes the one at `open`, skipping strings, template literals and comments. */
function matchBrace(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) return src.length; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) {
        if (src[i] === '\\') i++;
        else if (c === '`' && src[i] === '$' && src[i + 1] === '{') i = matchBrace(src, i + 1);
      }
      continue;
    }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return i;
  }
  return src.length;
}

/** End of a function: matches the parameter parentheses, then the body braces. */
function funcEnd(src, idx) {
  let depth = 0, i = src.indexOf('(', idx);
  for (; i < src.length; i++) { if (src[i] === '(') depth++; if (src[i] === ')' && --depth === 0) break; }
  return matchBrace(src, src.indexOf('{', i));
}

function classBlock(src, start) {
  return src.slice(start, matchBrace(src, src.indexOf('{', start)) + 1);
}

// ---------- web components ----------
const wcSrc = read('packages/web-components/src/components.js');
function wcSource(name) {
  const start = wcSrc.indexOf(`export class Ash${name} extends`);
  if (start < 0) return '';
  return classBlock(wcSrc, start);
}

// ---------- react ----------
const reactFiles = Object.fromEntries(['actions', 'forms', 'status', 'data', 'layout', 'overlays'].map((f) => [f, read(`packages/react/src/${f}.tsx`)]));
function reactSource(name) {
  for (const [file, src] of Object.entries(reactFiles)) {
    const start = src.search(new RegExp(`export (function|const) ${name}\\b`));
    if (start < 0) continue;
    let out = '';
    const iface = src.search(new RegExp(`export interface ${name}Props\\b`));
    if (iface >= 0 && iface < start) out += classBlock(src, iface) + '\n';
    const decl = src.slice(start, src.indexOf('\n', start));
    if (/forwardRef/.test(decl)) {
      const end = funcEnd(src, src.indexOf(`function ${name}(`, start));
      out += src.slice(start, src.indexOf(';', end) + 1);
    } else {
      out += src.slice(start, funcEnd(src, start) + 1);
    }
    return { path: `packages/react/src/${file}.tsx`, code: out };
  }
  return { path: '', code: '' };
}

// ---------- vue ----------
function vueSource(name) {
  const path = `packages/vue/src/components/Ash${name}.vue`;
  try { return { path, code: read(path) }; } catch { return { path: '', code: '' }; }
}

// ---------- svelte ----------
function svelteSource(name) {
  const path = `packages/svelte/src/lib/${name}.svelte`;
  try { return { path, code: read(path) }; } catch { return { path: '', code: '' }; }
}

// ---------- css per component ----------
const css = read('packages/styles/components.css');
const CSS_PREFIX = {
  button: ['ash-btn'], 'icon-button': ['ash-icon-btn'], 'split-button': ['ash-split'], menu: ['ash-menu'], 'copy-button': ['ash-copy'],
  'drag-handle': ['ash-grip'], 'search-field': ['ash-search'], dropdown: ['ash-ctl'], field: ['ash-field'], input: ['ash-input'],
  textarea: ['ash-textarea'], select: ['ash-select'], checkbox: ['ash-check'], 'segmented-control': ['ash-seg'], 'comment-box': ['ash-comment'],
  chip: ['ash-chip'], count: ['ash-count'], tag: ['ash-tag'], 'status-icon': ['ash-status'], 'stage-icon': ['ash-stage-icon'], icon: ['ash-icon'],
  avatar: ['ash-avatar'], 'activity-dot': ['ash-dot'], tooltip: ['ash-tip'], 'verify-check': ['ash-verify'], 'progress-bar': ['ash-progress'],
  toast: ['ash-toast'], 'empty-state': ['ash-empty'], 'data-table': ['ash-table'], 'key-value-list': ['ash-kv'], 'stage-cell': ['ash-stage-cell'],
  'stage-chits': ['ash-chit'], 'time-in-stage': ['ash-time'], 'activity-feed': ['ash-feed'], 'document-list': ['ash-doc'],
  'workload-row': ['ash-workload'], 'top-nav': ['ash-nav'], 'page-header': ['ash-page-header'], 'panel-tools': ['ash-panel-tools'],
  'side-card': ['ash-side-card'], 'section-card': ['ash-section'], 'stage-tabs': ['ash-stage-tab'], 'task-card': ['ash-task', 'ash-subtask'],
  toolbar: ['ash-toolbar'], 'filter-panel': ['ash-filters'], 'filter-chips': ['ash-chips', 'ash-fchip'], 'bulk-bar': ['ash-bulk'],
  'assignee-picker': ['ash-assignee'], rail: ['ash-rail'], dialog: ['ash-scrim', 'ash-dialog'], 'dialog-section': ['ash-dsec'], 'option-list': ['ash-options', 'ash-option']
};
const rules = [];
{
  // Flat split of top-level rules (the stylesheet has no nested blocks except @keyframes/@media, kept whole).
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const sel = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const close = sel.startsWith('@') ? matchBrace(css, open) : css.indexOf('}', open);
    rules.push({ sel, text: (sel + ' ' + css.slice(open, close + 1)).trim() });
    i = close + 1;
  }
}
function cssFor(id) {
  const prefixes = CSS_PREFIX[id] || [];
  return rules.filter((r) => !r.sel.startsWith('@') && prefixes.some((p) => new RegExp(`\\.${p}(?![\\w-])|\\.${p}(--|__)`).test(r.sel))).map((r) => r.text).join('\n');
}

const sources = {};
for (const c of COMPONENTS) {
  sources[c.id] = {
    wc: { path: 'packages/web-components/src/components.js', code: wcSource(c.name) },
    react: reactSource(c.name),
    vue: vueSource(c.name),
    svelte: svelteSource(c.name),
    css: { path: 'packages/styles/components.css', code: cssFor(c.id) }
  };
  for (const fw of ['wc', 'react', 'vue', 'svelte']) if (!sources[c.id][fw].code) console.warn('missing source', fw, c.id);
}

// ---------- tokens ----------
const tokensCss = read('packages/styles/tokens.css');
const tokens = [];
let group = '';
for (const line of tokensCss.split('\n')) {
  const g = line.match(/^\s*\/\*\s*(.+?)\s*\*\//);
  if (g && !line.includes('--ash-')) { group = g[1].replace(/:.*$/, ''); continue; }
  const m = line.match(/^\s*(--ash-[\w-]+):\s*(.+);/);
  if (m) tokens.push({ name: m[1], value: m[2], group });
}

const data = { sources, tokens, version: JSON.parse(read('package.json')).version, built: new Date().toISOString().slice(0, 10) };

// ---------- bundle the app ----------
const out = await build({
  entryPoints: [new URL('docs/src/app.js', root).pathname],
  bundle: true, format: 'iife', write: false, minify: true, legalComments: 'none', target: 'es2020'
});
const js = out.outputFiles[0].text;
const docsCss = read('docs/src/docs.css');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ashvin UI Toolkit</title>
<meta name="claude:search" content="Ashvin UI Toolkit component library docs: web components, React, Vue and Svelte components for the order clearance app, with live examples, props, events and source.">
<style>${tokensCss}\n${docsCss}</style>
</head>
<body>
<div id="app"></div>
<script type="application/json" id="ash-docs-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
mkdirSync(new URL('docs/dist/', root), { recursive: true });
writeFileSync(new URL('docs/dist/index.html', root), html);
console.log(`docs/dist/index.html ${(html.length / 1024).toFixed(0)} KB, ${COMPONENTS.length} components`);
