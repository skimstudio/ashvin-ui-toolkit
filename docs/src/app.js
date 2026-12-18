/* Ashvin UI Toolkit docs: a small Storybook-style browser. Live previews use the web components;
   code samples are generated for all four frameworks from the same story args. */
import '../../packages/web-components/src/index.js';
import { ICONS, ICON_NAMES } from '../../packages/icons/index.js';
import { STATUS_META, STAGE_META, esc } from '../../packages/core/index.js';
import { COMPONENTS, CATEGORIES, PATTERNS } from './catalog.js';
import { patternHtml, patternSpec } from './patterns.js';
import { makeConverter } from './convert.js';
import { kebab, cap, VUE_MODEL, realDefault, demoArgs, snippet, importLine, eventName } from './snippets.js';

const DATA = JSON.parse(document.getElementById('ash-docs-data').textContent);
const FW = [['wc', 'Web Components'], ['react', 'React'], ['vue', 'Vue'], ['svelte', 'Svelte']];
const FW_NAME = () => FW.find(([k]) => k === fw)[1];
const openCode = new Set(); // story code panels left open, kept across framework switches
const byId = Object.fromEntries(COMPONENTS.map((c) => [c.id, c]));

const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage may be unavailable */ } }
};
let fw = store.get('ash-docs-fw', 'wc');
if (!FW.some(([k]) => k === fw)) fw = 'wc';

/* ============================ helpers ============================ */
/* ---------- syntax highlighting (tokenizer, escapes every piece) ---------- */
const TOKEN = /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.:-]*|\/?>)|(\b(?:import|from|export|const|let|var|function|return|if|else|for|of|in|new|class|extends|static|this|true|false|null|undefined|async|await|type|interface|default|get|set|void)\b)|(\b\d+(?:\.\d+)?\b)|([@:#[(]?[A-Za-z_$][\w$.-]*\]?\)?(?==))/g;
function highlight(code) {
  let out = '', last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [t, com, str, tag, kw, num, attr] = m;
    const cls = com ? 't-com' : str ? 't-str' : tag ? 't-tag' : kw ? 't-kw' : num ? 't-num' : attr ? 't-attr' : '';
    out += `<span class="${cls}">${esc(t)}</span>`;
    last = m.index + t.length;
  }
  return out + esc(code.slice(last));
}

function codeBlock(code, { tall = false } = {}) {
  const id = 'c' + Math.random().toString(36).slice(2, 8);
  return `<div class="code${tall ? ' code--tall' : ''}"><button class="copy" data-copy="${id}">Copy</button><pre id="${id}"><code>${highlight(code)}</code></pre></div>`;
}

function fwTabs(active, attr) {
  return FW.map(([k, label]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === active}">${label}</button>`).join('');
}

/* ---------- live preview ---------- */
function mountPreview(host, c, args, story) {
  host.textContent = '';
  const el = document.createElement(c.tag);
  for (const p of c.props) {
    const v = args[p.name];
    if (v === undefined || v === null) continue;
    if (p.type === 'boolean') { if (v) el.setAttribute(kebab(p.name), ''); else if (realDefault(c, p) === true) el.setAttribute(kebab(p.name), 'false'); }
    else if (p.type === 'json') el.setAttribute(kebab(p.name), JSON.stringify(v));
    else if (v !== '' || realDefault(c, p)) el.setAttribute(kebab(p.name), String(v));
  }
  if (c.tag === 'ash-toast') { el.setAttribute('inline', ''); if (!('duration' in (story ? story.args : {}))) el.setAttribute('duration', '0'); }
  if (c.tag === 'ash-dialog') el.setAttribute('inline', '');
  if (story && story.slot) el.innerHTML = story.slot;
  host.append(el);
  return el;
}

/* ============================ pages ============================ */
const app = document.getElementById('app');
app.innerHTML = `
  <div class="app" id="shell">
    <aside class="side" aria-label="Library">
      <div class="side__brand">${ICONS['brand-arc']}<div><b>Ashvin UI Toolkit</b><small>v${esc(DATA.version)} · ${COMPONENTS.length} components</small></div></div>
      <div class="side__search"><input type="search" id="q" placeholder="Find a component" aria-label="Find a component"></div>
      <nav class="side__nav" id="nav"></nav>
      <div class="side__foot">Web Components · React · Vue · Svelte</div>
    </aside>
    <div class="main">
      <div class="bar">
        <button class="tool menu-btn" id="menuBtn" aria-label="Open navigation">${ICONS['panel-left']}</button>
        <div class="bar__crumb" id="crumb"></div>
        <span class="fw__label" id="fwLabel">Docs for</span>
        <div class="fw" role="group" aria-labelledby="fwLabel" id="fw">${fwTabs(fw, 'fw')}</div>
      </div>
      <div class="page" id="page"></div>
    </div>
  </div>`;
const $ = (s, r = document) => r.querySelector(s);
const page = $('#page');

function navHtml(filter = '') {
  const f = filter.trim().toLowerCase();
  const link = (href, label, extra = '') => `<a class="side__link" href="#${href}" data-href="${href}">${esc(label)}${extra}</a>`;
  const match = (s) => !f || s.toLowerCase().includes(f);
  let html = '';
  const intro = [['/intro', 'Overview'], ['/start', 'Getting started'], ['/coverage', 'UI coverage']].filter(([, l]) => match(l));
  if (intro.length) html += `<div class="side__group"><span>Introduction</span>${intro.map(([h, l]) => link(h, l)).join('')}</div>`;
  const found = [['/foundations/colors', 'Colors'], ['/foundations/type', 'Typography'], ['/foundations/shape', 'Spacing and shape'], ['/foundations/status', 'Status system'], ['/foundations/icons', 'Icons']].filter(([, l]) => match(l));
  if (found.length) html += `<div class="side__group"><span>Foundations</span>${found.map(([h, l]) => link(h, l)).join('')}</div>`;
  for (const [cat, label] of CATEGORIES) {
    const items = COMPONENTS.filter((c) => c.category === cat && (match(c.name) || match(c.tag) || match(c.description)));
    if (items.length) html += `<div class="side__group"><span>${esc(label)}</span>${items.map((c) => link('/components/' + c.id, c.name)).join('')}</div>`;
  }
  const pats = PATTERNS.filter((p) => match(p.name));
  if (pats.length) html += `<div class="side__group"><span>Patterns</span>${pats.map((p) => link('/patterns/' + p.id, p.name)).join('')}</div>`;
  return html || '<p class="muted" style="padding:10px">Nothing matches.</p>';
}

function setActiveNav(path) {
  for (const a of document.querySelectorAll('.side__link')) {
    const h = a.dataset.href;
    a.classList.toggle('is-active', path === h || path.startsWith(h + '/'));
  }
}

function crumb(parts) {
  $('#crumb').innerHTML = parts.map((p, i) => (i === parts.length - 1 ? `<b>${esc(p)}</b>` : esc(p))).join(' / ');
}

/* ---------- component page ---------- */
function componentPage(c, view) {
  const catLabel = CATEGORIES.find(([k]) => k === c.category)[1];
  crumb(['Components', catLabel, c.name]);
  const usage = { wc: `<${c.tag}>`, react: `import { ${c.name} } from '@ashvin-ui/react'`, vue: `import { Ash${c.name} } from '@ashvin-ui/vue'`, svelte: `import { ${c.name} } from '@ashvin-ui/svelte'` }[fw];
  const names = `<span class="usage"><span class="usage__fw">${FW_NAME()}</span><code>${esc(usage)}</code></span>`;
  const tabs = [['docs', 'Docs'], ['playground', 'Playground'], ['source', 'Source']]
    .map(([k, l]) => `<a href="#/components/${c.id}${k === 'docs' ? '' : '/' + k}" class="${view === k ? 'is-active' : ''}">${l}</a>`).join('');
  let body = '';
  if (view === 'playground') body = playgroundHtml(c);
  else if (view === 'source') body = sourceHtml(c);
  else body = docsHtml(c);
  page.innerHTML = `<div class="wrap"><header class="ph"><h1>${esc(c.name)}</h1><p class="lede">${esc(c.description)}</p><div class="tags">${names}</div></header><nav class="tabs">${tabs}</nav>${body}</div>`;
  if (view === 'playground') initPlayground(c);
  else initDocs(c);
}

function docsHtml(c) {
  const used = c.usedIn && c.usedIn.length ? `<h3 class="sub">Where it appears in the app</h3><ul class="used">${c.usedIn.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : '';
  const stories = c.stories.map((s, i) => `
    <section class="story" data-story="${i}">
      <div class="story__head"><b>${esc(s.name)}</b><span class="sp"></span>
        <button class="tool" data-bg aria-pressed="false" title="Show on the app background">App background</button>
        <button class="tool" data-show-code aria-expanded="false">Show code</button></div>
      <div class="story__canvas"${s.height ? ` style="min-height:${s.height}px"` : ''}><div class="frame" data-mount></div></div>
      <div class="story__code" hidden></div>
    </section>`).join('');
  return `${used}<h2 class="sec">Examples</h2>${stories}<h2 class="sec">API</h2>${apiHtml(c)}`;
}

const SVELTE_BINDABLE = new Set(['value', 'checked', 'indeterminate', 'collapsed', 'open', 'selected', 'sortKey', 'sortDir']);
function apiHtml(c) {
  const props = c.props.length ? `<table class="api"><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>${c.props.map((p) => {
    const d = realDefault(c, p);
    let name = p.name;
    if (fw === 'vue' && p.name === 'value' && VUE_MODEL.has(c.id)) name = 'modelValue <span class="muted">(v-model)</span>';
    else if (fw === 'wc' || fw === 'vue') name = kebab(p.name);
    if (fw === 'svelte' && SVELTE_BINDABLE.has(p.name)) name += ' <span class="muted">(bindable)</span>';
    const ty = p.type === 'enum' ? p.options.map((o) => `'${o}'`).join(' | ') : p.type === 'json' ? 'array | object' : p.type === 'icon' ? 'IconName' : p.type;
    return `<tr><td><code>${name}</code></td><td class="ty">${esc(ty)}</td><td class="df" title="${esc(JSON.stringify(d ?? ''))}">${d === undefined || d === null || d === '' ? '<span class="muted">—</span>' : esc(JSON.stringify(d))}</td><td>${esc(p.desc)}</td></tr>`;
  }).join('')}</tbody></table>` : '<p class="muted">No props. Content goes in the slots.</p>';
  const evs = c.events.length ? `<h3 class="sub">Events</h3><table class="api"><thead><tr><th>${FW.find(([k]) => k === fw)[1]}</th><th>Payload</th></tr></thead><tbody>${c.events.map(([e, d]) => `<tr><td><code>${esc(eventName(fw, e))}</code></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>` : '';
  const slotNames = { wc: (n) => n === 'default' ? 'default slot' : `slot="${n}"`, react: (n) => n === 'default' ? 'children' : `${n} prop`, vue: (n) => n === 'default' ? 'default slot' : `#${n}`, svelte: (n) => n === 'default' ? 'children' : `{#snippet ${n}()}` };
  const slots = c.slots.length ? `<h3 class="sub">Content</h3><table class="api"><thead><tr><th>Where</th><th>What goes there</th></tr></thead><tbody>${c.slots.map(([n, d]) => `<tr><td><code>${esc(slotNames[fw](n === 'trigger' && fw === 'react' ? 'trigger' : n === 'brand' && (fw === 'react' || fw === 'svelte') ? 'brandSlot' : n === 'grip' ? 'grip' : n))}</code></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>` : '';
  return props + evs + slots;
}

function initDocs(c) {
  for (const sec of page.querySelectorAll('.story')) {
    const s = c.stories[Number(sec.dataset.story)];
    const args = demoArgs(c, s);
    mountPreview($('[data-mount]', sec), c, args, s);
    const codeHost = $('.story__code', sec);
    const key = `${c.id}#${sec.dataset.story}`;
    const btn = $('[data-show-code]', sec);
    const setOpen = (open) => {
      codeHost.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Hide code' : 'Show code';
      if (open) { codeHost.innerHTML = codeBlock(snippet(fw, c, args, s)); openCode.add(key); } else openCode.delete(key);
    };
    btn.addEventListener('click', () => setOpen(codeHost.hidden));
    if (openCode.has(key)) setOpen(true);
    $('[data-bg]', sec).addEventListener('click', (e) => {
      const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
      e.currentTarget.setAttribute('aria-pressed', String(on));
      $('.story__canvas', sec).classList.toggle('is-app', on);
    });
  }
}

/* ---------- playground ---------- */
let play = null;
function playgroundHtml(c) {
  const storyBtns = c.stories.map((s, i) => `<button class="tool" data-pstory="${i}" aria-pressed="${i === 0}">${esc(s.name)}</button>`).join('');
  return `
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:18px">${storyBtns}</div>
    <div class="play">
      <div>
        <div class="story__head"><span class="muted" style="font-size:12.5px">Live preview</span><span class="sp"></span>
          <span class="toolgroup" role="group" aria-label="Width">${[['100%', 'Full'], ['768px', 'Tablet'], ['390px', 'Phone']].map(([w, l], i) => `<button class="tool" data-width="${w}" aria-pressed="${i === 0}">${l}</button>`).join('')}</span>
          <span class="toolgroup" role="group" aria-label="Background">${[['white', 'White'], ['app', 'App'], ['grid', 'Grid']].map(([b, l], i) => `<button class="tool" data-pbg="${b}" aria-pressed="${i === 0}">${l}</button>`).join('')}</span>
          <button class="tool" data-reset>Reset</button></div>
        <div class="story__canvas" id="pcanvas"><div class="frame" id="pframe"></div></div>
      </div>
      <div class="play__panel">
        <div class="ptabs"><button data-ptab="controls" aria-pressed="true">Controls</button><button data-ptab="events" aria-pressed="false">Events <span id="evcount"></span></button><button data-ptab="code" aria-pressed="false">Code</button><span class="sp"></span></div>
        <div id="ppanel"></div>
      </div>
    </div>`;
}

function initPlayground(c) {
  if (!play || play.c !== c) play = { c, story: 0, args: demoArgs(c, c.stories[0]), log: [], tab: 'controls' };
  for (const x of page.querySelectorAll('[data-pstory]')) x.setAttribute('aria-pressed', String(Number(x.dataset.pstory) === play.story));
  const frame = $('#pframe');
  const remount = () => {
    play.el = mountPreview(frame, c, play.args, c.stories[play.story]);
    const h = c.stories[play.story].height;
    $('#pcanvas').style.minHeight = h ? h + 'px' : '';
  };
  // Log every ash-* event the preview fires, and keep controls in sync with state changes.
  const evNames = new Set(c.events.map(([e]) => e === 'click' ? 'click' : 'ash-' + kebab(e)));
  for (const n of evNames) {
    frame.addEventListener(n, (e) => {
      if (n === 'click' && e.target !== play.el) return;
      play.log.unshift([n, e.detail && Object.keys(e.detail).length ? JSON.stringify(e.detail) : '']);
      play.log = play.log.slice(0, 50);
      $('#evcount').textContent = `(${play.log.length})`;
      if (e.detail) {
        for (const k of ['value', 'checked', 'collapsed', 'open', 'selected']) {
          if (k in e.detail && c.props.some((p) => p.name === k)) play.args[k] = e.detail[k];
        }
        if ('key' in e.detail && 'dir' in e.detail) { play.args.sortKey = e.detail.key; play.args.sortDir = e.detail.dir; }
      }
      renderPanel();
    });
  }
  const renderPanel = () => {
    const host = $('#ppanel');
    for (const b of page.querySelectorAll('[data-ptab]')) b.setAttribute('aria-pressed', String(b.dataset.ptab === play.tab));
    if (play.tab === 'events') {
      host.innerHTML = `<ul class="log">${play.log.length ? play.log.map(([n, d]) => `<li><b>${esc(eventName(fw, n === 'click' ? 'click' : n.slice(3).replace(/-([a-z])/g, (_, x) => x.toUpperCase())))}</b><span>${esc(d)}</span></li>`).join('') : '<li class="empty">Interact with the preview. Events it fires show up here.</li>'}</ul>`;
      return;
    }
    if (play.tab === 'code') {
      host.innerHTML = codeBlock(importLine(fw, c) + '\n\n' + snippet(fw, c, play.args, c.stories[play.story]));
      return;
    }
    if (document.activeElement && host.contains(document.activeElement)) return; // don't rebuild while editing
    host.innerHTML = c.props.length ? `<table class="controls"><thead><tr><th>Name</th><th>Description</th><th>Control</th></tr></thead><tbody>${c.props.map((p) => `<tr><td>${esc(p.name)}<span class="type">${esc(p.type === 'enum' ? 'enum' : p.type)}</span></td><td class="desc">${esc(p.desc)}</td><td>${control(p, play.args[p.name])}</td></tr>`).join('')}</tbody></table>` : '<p class="muted" style="padding:14px">This component has no props.</p>';
  };
  const control = (p, v) => {
    const n = esc(p.name);
    if (p.type === 'boolean') return `<label class="switch"><input type="checkbox" data-ctl="${n}"${v ? ' checked' : ''} aria-label="${n}"><span></span></label>`;
    if (p.type === 'enum') return `<select data-ctl="${n}" aria-label="${n}">${p.options.map((o) => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    if (p.type === 'icon') return `<select data-ctl="${n}" aria-label="${n}"><option value="">(none)</option>${ICON_NAMES.map((o) => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    if (p.type === 'number') return `<input type="number" data-ctl="${n}" value="${esc(v ?? '')}" aria-label="${n}">`;
    if (p.type === 'json') return `<textarea data-ctl="${n}" rows="${Math.min(10, JSON.stringify(v ?? null, null, 2).split('\n').length)}" aria-label="${n}" spellcheck="false">${esc(JSON.stringify(v ?? null, null, 2))}</textarea>`;
    return `<input type="text" data-ctl="${n}" value="${esc(v ?? '')}" aria-label="${n}">`;
  };
  const onCtl = (e) => {
    const t = e.target.closest('[data-ctl]');
    if (!t) return;
    const p = c.props.find((x) => x.name === t.dataset.ctl);
    let v;
    if (p.type === 'boolean') v = t.checked;
    else if (p.type === 'number') v = t.value === '' ? undefined : Number(t.value);
    else if (p.type === 'json') { try { v = JSON.parse(t.value); t.classList.remove('is-bad'); } catch { t.classList.add('is-bad'); return; } }
    else v = t.value;
    play.args[p.name] = v;
    remount();
  };
  $('#ppanel').addEventListener('input', onCtl);
  $('#ppanel').addEventListener('change', onCtl);
  for (const b of page.querySelectorAll('[data-ptab]')) b.addEventListener('click', () => { play.tab = b.dataset.ptab; $('#ppanel').textContent = ''; renderPanel(); });
  for (const b of page.querySelectorAll('[data-pstory]')) b.addEventListener('click', () => {
    play.story = Number(b.dataset.pstory);
    play.args = demoArgs(c, c.stories[play.story]);
    for (const x of page.querySelectorAll('[data-pstory]')) x.setAttribute('aria-pressed', String(x === b));
    remount(); $('#ppanel').textContent = ''; renderPanel();
  });
  for (const b of page.querySelectorAll('[data-width]')) b.addEventListener('click', () => {
    frame.style.maxWidth = b.dataset.width;
    for (const x of page.querySelectorAll('[data-width]')) x.setAttribute('aria-pressed', String(x === b));
  });
  for (const b of page.querySelectorAll('[data-pbg]')) b.addEventListener('click', () => {
    const cv = $('#pcanvas');
    cv.classList.toggle('is-app', b.dataset.pbg === 'app');
    cv.classList.toggle('is-grid', b.dataset.pbg === 'grid');
    for (const x of page.querySelectorAll('[data-pbg]')) x.setAttribute('aria-pressed', String(x === b));
  });
  $('[data-reset]').addEventListener('click', () => { play.args = demoArgs(c, c.stories[play.story]); play.log = []; $('#evcount').textContent = ''; remount(); $('#ppanel').textContent = ''; renderPanel(); });
  remount();
  if (play.log.length) $('#evcount').textContent = `(${play.log.length})`;
  renderPanel();
}

/* ---------- source ---------- */
function sourceHtml(c) {
  const src = DATA.sources[c.id][fw], css = DATA.sources[c.id].css;
  const block = (title, f) => `<h3 class="sub">${title}</h3><div class="code-block"><div class="code__tabs"><span class="code__path">${esc(f.path)}</span></div>${codeBlock(f.code || '/* not found */', { tall: true })}</div>`;
  return `<p class="muted" style="margin-top:16px">How ${esc(c.name)} is built in the ${FW_NAME()} package, and the shared styles it uses.</p>${block('Component', src)}${block('Styles', css)}`;
}
/* ---------- intro, getting started, coverage, foundations ---------- */
function introPage() {
  crumb(['Introduction', 'Overview']);
  const cats = CATEGORIES.map(([k, label]) => {
    const list = COMPONENTS.filter((c) => c.category === k);
    return `<a class="card" href="#/components/${list[0].id}"><div class="preview">${previewFor(k)}</div><b>${esc(label)}</b><p>${list.map((c) => c.name).join(', ')}</p></a>`;
  }).join('');
  page.innerHTML = `<div class="wrap">
    <section class="hero"><h1>Ashvin UI Toolkit</h1><p>The components behind the order clearance app: the Orders list, the order page with its stages and tasks, and the Tasks queue. One design, built four ways. You're reading the ${FW_NAME()} docs; switch frameworks in the top right.</p>
      <div class="stats"><div><b>${COMPONENTS.length}</b><span>components</span></div><div><b>4</b><span>frameworks: Web Components, React, Vue, Svelte</span></div><div><b>${ICON_NAMES.length}</b><span>icons</span></div><div><b>${DATA.tokens.length}</b><span>design tokens</span></div></div></section>
    <h2 class="sec">Browse</h2><div class="cards">${cats}<a class="card" href="#/patterns/order-page"><div class="preview"><ash-stage-icon stage="dc" boxed></ash-stage-icon><ash-status-icon status="rej"></ash-status-icon><ash-chip tone="failed">Failed</ash-chip></div><b>Patterns</b><p>Whole screens assembled from the components.</p></a></div>
    <h2 class="sec">How the library is built</h2>
    <div class="cards">
      <div class="card"><b>One stylesheet</b><p><code>@ashvin-ui/styles</code> holds the tokens and every component's CSS. All four packages render the same class names, so they look identical.</p></div>
      <div class="card"><b>One set of behavior</b><p><code>@ashvin-ui/core</code> owns status order, labels, filter and selection logic, so a stage tab reads the same in every framework.</p></div>
      <div class="card"><b>Four front ends</b><p>Custom elements with shadow DOM, React function components, Vue single-file components and Svelte 5 components.</p></div>
    </div>
    <div class="note">Every page follows the framework picked in the top right: code samples, prop and event names, setup steps and source. Previews are rendered live and look the same in every framework.</div>
  </div>`;
}

function previewFor(cat) {
  return {
    actions: '<ash-button size="sm">Fax referrer</ash-button><ash-split-button label="Re-request" items=\'[{"label":"Appeal","value":"a"}]\'></ash-split-button>',
    forms: '<ash-search-field placeholder="Search"></ash-search-field><ash-checkbox checked label="Done"></ash-checkbox>',
    status: '<ash-status-icon status="you"></ash-status-icon><ash-status-icon status="wait"></ash-status-icon><ash-chip tone="done">Verified</ash-chip><ash-count value="1/6" tone="bad"></ash-count>',
    data: '<ash-stage-chits stages=\'[{"id":"qual","name":"Qualification","state":"done"},{"id":"dc","name":"Delivery clearance","state":"current","counts":{"you":1,"wait":1}}]\'></ash-stage-chits><ash-time-in-stage value="2 days"></ash-time-in-stage>',
    layout: '<ash-panel-tools></ash-panel-tools>',
    overlays: '<ash-option-list options=\'[{"value":"q","label":"Qualified","description":"Move on"}]\' style="width:180px"></ash-option-list>'
  }[cat] || '';
}

function startPage() {
  crumb(['Introduction', 'Getting started']);
  const install = {
    wc: `npm install @ashvin-ui/web-components @ashvin-ui/styles

// main.js
import '@ashvin-ui/styles/tokens.css';   // tokens on the page; components carry their own CSS
import '@ashvin-ui/web-components';       // registers every <ash-*> element

// any HTML
<ash-button variant="secondary">Cancel</ash-button>
<script>
  document.querySelector('ash-split-button')
    .addEventListener('ash-select', (e) => console.log(e.detail.value));
</script>

// no build step: load the bundle directly
<script type="module" src="node_modules/@ashvin-ui/web-components/dist/ashvin-ui.js"></script>`,
    react: `npm install @ashvin-ui/react @ashvin-ui/styles

import '@ashvin-ui/styles';
import { Button, TaskCard } from '@ashvin-ui/react';

export function PriorAuth() {
  return (
    <TaskCard
      status="rej"
      heading="Prior auth"
      reason="Denied on 2 items"
      action="Re-request"
      menu={[{ label: 'Appeal', value: 'appeal' }]}
      assignee="M. Ruiz"
      onAction={() => reRequest()}
      onSelect={({ value }) => value === 'appeal' && openAppeal()}
    />
  );
}`,
    vue: `npm install @ashvin-ui/vue @ashvin-ui/styles

// main.ts
import '@ashvin-ui/styles';
import AshvinUI from '@ashvin-ui/vue';
createApp(App).use(AshvinUI).mount('#app');   // or import components one by one

<!-- any component -->
<script setup lang="ts">
import { ref } from 'vue';
const stage = ref('dc');
</script>
<template>
  <AshStageTabs v-model="stage" :stages="stages" @change="({ value }) => track(value)" />
</template>`,
    svelte: `npm install @ashvin-ui/svelte @ashvin-ui/styles

<!-- +layout.svelte (or your root component) -->
<script>
  import '@ashvin-ui/styles';
</script>

<!-- any component -->
<script>
  import { StageTabs, TaskCard } from '@ashvin-ui/svelte';
  let stage = $state('dc');
</script>

<StageTabs {stages} bind:value={stage} onChange={({ value }) => track(value)} />
<TaskCard status="rej" heading="Prior auth" action="Re-request" onAction={reRequest} />`
  };
  const evRows = [['A value changed', 'ash-change', 'onChange', '@change / v-model', 'onChange / bind:value'], ['A menu item was chosen', 'ash-select', 'onSelect', '@select', 'onSelect'], ['A card folded', 'ash-toggle', 'onToggle', '@toggle / v-model:collapsed', 'onToggle / bind:collapsed'], ['Rows selected', 'ash-selection-change', 'onSelectionChange', '@selection-change / v-model:selected', 'onSelectionChange / bind:selected']];
  page.innerHTML = `<div class="wrap"><header class="ph"><h1>Getting started</h1><p class="lede">Setting up the toolkit in ${FW_NAME() === 'Web Components' ? 'any page, with Web Components' : FW_NAME()}.</p></header>
    <h2 class="sec">Install and use</h2><div class="code-block" id="inst"></div>
    <h2 class="sec">Packages</h2>
    <table class="api"><thead><tr><th>Package</th><th>What it is</th></tr></thead><tbody>
      <tr><td><code>@ashvin-ui/styles</code></td><td>Design tokens (<code>tokens.css</code>) and component CSS (<code>components.css</code>); <code>index.css</code> has both.</td></tr>
      <tr><td><code>@ashvin-ui/icons</code></td><td>${ICON_NAMES.length} SVG icons as strings that draw in the current text color.</td></tr>
      <tr><td><code>@ashvin-ui/core</code></td><td>Framework-free logic: status order and labels, stage summaries, selection, sorting and filter helpers.</td></tr>
${fw === 'wc' ? `<tr><td><code>@ashvin-ui/web-components</code></td><td>Custom elements <code>&lt;ash-*&gt;</code> with shadow DOM. Works in any framework or none.</td></tr>` : ''}
${fw === 'react' ? `<tr><td><code>@ashvin-ui/react</code></td><td>React 18+ function components with TypeScript types.</td></tr>` : ''}
${fw === 'vue' ? `<tr><td><code>@ashvin-ui/vue</code></td><td>Vue 3.5 single-file components with v-model support.</td></tr>` : ''}
${fw === 'svelte' ? `<tr><td><code>@ashvin-ui/svelte</code></td><td>Svelte 5 components (runes) with bindable values and snippet slots.</td></tr>` : ''}
    </tbody></table>
    <h2 class="sec">Events</h2><p class="muted">${{ wc: 'Components fire <code>ash-*</code> CustomEvents that bubble out of the shadow root. The payload is in <code>event.detail</code>.', react: 'Events are callback props. Each one receives a payload object, such as <code>{ value }</code>.', vue: 'Components emit events with a payload object, such as <code>{ value }</code>. Value-like props support <code>v-model</code>.', svelte: 'Events are callback props that receive a payload object, such as <code>{ value }</code>. Value-like props are bindable.' }[fw]}</p>
    <table class="api"><thead><tr><th>When</th><th>${FW_NAME()}</th></tr></thead><tbody>${evRows.map((r) => `<tr><td>${r[0]}</td><td><code>${esc(r[1 + FW.findIndex(([k]) => k === fw)])}</code></td></tr>`).join('')}</tbody></table>
    <h2 class="sec">Theming</h2><p class="muted">Every component reads the <code>--ash-*</code> custom properties${fw === 'wc' ? ', which also reach inside the shadow roots' : ''}. Override them on <code>:root</code> or on any container.</p>
    ${codeBlock(`:root {\n  --ash-accent: #2B5BD7;        /* primary buttons, links, active tabs */\n  --ash-accent-hover: #2149B0;\n  --ash-radius-md: 6px;         /* buttons and controls */\n  --ash-sans: "Inter", system-ui, sans-serif;\n}`)}
    <h2 class="sec">Accessibility</h2>
    <ol class="steps"><li>Menus, the filter panel and the owner picker open from real buttons with <code>aria-expanded</code>, move with the arrow keys and close on Escape or a click outside.</li><li>Stage tabs are a <code>tablist</code> that moves with the left and right arrow keys.</li><li>Icon-only buttons require a label; status icons announce their status.</li><li>Dialogs take focus when they open and give it back when they close.</li><li>Colors carry meaning together with an icon or a word, never alone.</li></ol>
  </div>`;
  $('#inst').innerHTML = codeBlock(install[fw], { tall: true });
}

const INVENTORY = [
  ['Top navigation', 'Brand, Home, Dashboard, Orders, Tasks, More menu', ['top-nav', 'menu']],
  ['Orders toolbar', 'Search filling the free space, status tabs with counts, stage filter, Filters panel, filter chips', ['toolbar', 'search-field', 'segmented-control', 'dropdown', 'filter-panel', 'filter-chips']],
  ['Orders table', 'Row selection, sortable headers, sticky header', ['data-table', 'checkbox', 'bulk-bar']],
  ['Patient column', 'Hanging activity dot, name, DOB, Urgent tag', ['activity-dot', 'tag']],
  ['Stage column', 'Stage icon and name, time in stage, Moved ahead', ['stage-cell', 'stage-icon', 'time-in-stage', 'tooltip']],
  ['Status column', 'Stage chits with counts or a check, Stages popover with per-stage time', ['stage-chits', 'count', 'status-icon']],
  ['Insurance column', 'Payer with verified, not verified or checking', ['verify-check']],
  ['Age and Owner columns', 'Age as plain text, owner avatar', ['avatar', 'assignee-picker']],
  ['Order page header', 'Back, patient name with status chip, subtitle, Referred by, Order ID with copy, Age, Waiting on, Actions, panel tools', ['page-header', 'icon-button', 'chip', 'copy-button', 'key-value-list', 'menu', 'panel-tools']],
  ['Left and right panels', 'Insurance, Documents, Prescription, Patient information, Activity cards; drag grips; fold; collapsed rail', ['side-card', 'drag-handle', 'key-value-list', 'document-list', 'segmented-control', 'rail']],
  ['Stage card', 'Stage tabs with time in stage and every open status counted', ['stage-tabs', 'count', 'time-in-stage']],
  ['Tasks section', 'Section heading with count, task rows, split action button, owner picker, sub-tasks on a guide line', ['section-card', 'task-card', 'split-button', 'status-icon', 'assignee-picker', 'button']],
  ['Items section', 'Items table with Edit on each row', ['section-card', 'data-table', 'icon-button']],
  ['Activity', 'Timeline of checks, assignments, status changes, notes; filter; comment box', ['activity-feed', 'dropdown', 'comment-box', 'chip']],
  ['Tasks screen', 'Scope tabs, Group by, Filters, grouped cards, row menu, bulk actions', ['toolbar', 'segmented-control', 'dropdown', 'filter-panel', 'section-card', 'data-table', 'menu', 'bulk-bar', 'empty-state']],
  ['Team workload and Recent completions', 'Per-person bars split by status, completed list', ['side-card', 'workload-row', 'progress-bar', 'avatar', 'chip']],
  ['Dialogs', 'Fax referrer, Edit item, Set delivery date, Edit insurance, Appeal, Review qualification: one shell with sections, fields and choices', ['dialog', 'dialog-section', 'field', 'input', 'select', 'textarea', 'checkbox', 'option-list', 'button']],
  ['Feedback', 'Confirmation toasts after assigning, reminding, sending', ['toast']],
  ['Iconography', `All ${ICON_NAMES.length} icons from the app`, ['icon']]
];
function coveragePage() {
  crumb(['Introduction', 'UI coverage']);
  const linked = new Set(INVENTORY.flatMap((r) => r[2]));
  const unlinked = COMPONENTS.filter((c) => !linked.has(c.id));
  page.innerHTML = `<div class="wrap"><header class="ph"><h1>UI coverage</h1><p class="lede">Every part of the order clearance app and the components that build it. All ${COMPONENTS.length} components are available in ${FW_NAME()}, as in every other frameworks.</p></header>
    <table class="cov"><thead><tr><th>Area</th><th>What's there</th><th>Components</th><th>In ${FW_NAME()}</th></tr></thead><tbody>
    ${INVENTORY.map(([area, what, ids]) => `<tr><td>${esc(area)}</td><td class="muted">${esc(what)}</td><td>${ids.map((id) => `<a href="#/components/${id}">${esc(byId[id].name)}</a>`).join(' ')}</td>${[fw].map((f) => `<td>${ids.every((id) => DATA.sources[id][f].code) ? '<span class="yes" title="Available">✓</span>' : '—'}</td>`).join('')}</tr>`).join('')}
    </tbody></table>
    ${unlinked.length ? `<p class="muted">Also available: ${unlinked.map((c) => `<a href="#/components/${c.id}">${esc(c.name)}</a>`).join(', ')}.</p>` : ''}
  </div>`;
}

function foundationsPage(which) {
  const titles = { colors: 'Colors', type: 'Typography', shape: 'Spacing and shape', status: 'Status system', icons: 'Icons' };
  crumb(['Foundations', titles[which] || 'Colors']);
  let body = '';
  if (which === 'type') {
    const sizes = DATA.tokens.filter((t) => t.name.startsWith('--ash-text-'));
    body = `<h2 class="sec">Scale</h2>${sizes.map((t) => `<div class="specimen"><code>${t.name}<br>${t.value}</code><span style="font-size:var(${t.name})">Prior auth denied on 2 items</span></div>`).join('')}
      <h2 class="sec">Families</h2><div class="specimen"><code>--ash-sans</code><span>System sans for everything you read</span></div><div class="specimen"><code>--ash-mono</code><span style="font-family:var(--ash-mono)">6HP1T · NMS-30110 · MCD 0048 2193</span></div>
      <h2 class="sec">Labels</h2><div class="specimen"><code>.ash-label</code><span style="font-size:12px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--ash-accent)">Insurance</span></div>`;
  } else if (which === 'shape') {
    const radii = DATA.tokens.filter((t) => t.name.startsWith('--ash-radius-') && !t.name.endsWith('pill'));
    const space = DATA.tokens.filter((t) => t.name.startsWith('--ash-space-'));
    const ctl = DATA.tokens.filter((t) => t.name.startsWith('--ash-control-'));
    body = `<h2 class="sec">Radius</h2><div class="boxes">${radii.map((t) => `<figure><i style="width:64px;height:64px;border-radius:var(${t.name})"></i>${t.name.replace('--ash-radius-', '')} · ${t.value}</figure>`).join('')}</div>
      <h2 class="sec">Spacing</h2><div class="boxes">${space.map((t) => `<figure><i style="width:var(${t.name});height:var(${t.name})"></i>${t.value}</figure>`).join('')}</div>
      <h2 class="sec">Control heights</h2><p class="muted">28px in tables and task rows, 32px in toolbars, 36px in dialogs.</p><div class="boxes">${ctl.map((t) => `<figure><i style="width:110px;height:var(${t.name});border-radius:9px"></i>${t.name.replace('--ash-control-', '')} · ${t.value}</figure>`).join('')}</div>
      <h2 class="sec">Elevation</h2><div class="boxes"><figure><i style="width:160px;height:80px;background:#fff;border-color:var(--ash-line);border-radius:12px;box-shadow:var(--ash-shadow-pop)"></i>--ash-shadow-pop (menus)</figure><figure><i style="width:160px;height:80px;background:#fff;border-color:var(--ash-line);border-radius:16px;box-shadow:var(--ash-shadow-dialog)"></i>--ash-shadow-dialog</figure></div>`;
  } else if (which === 'status') {
    body = `<p class="muted" style="margin-top:16px">Six task statuses, always ordered worst first. Each has an icon, a word and a color, so meaning never rests on color alone.</p><div class="status-grid">${Object.entries(STATUS_META).map(([k, m]) => `<div><div class="row"><ash-status-icon status="${k}" size="lg"></ash-status-icon><b>${esc(m.label)}</b></div><div class="row"><ash-count value="2" tone="${m.countTone}" solid></ash-count><ash-count value="2" tone="${m.countTone === 'rej' ? 'bad' : m.countTone}"></ash-count><ash-chip tone="${m.tone}">${esc(m.label)}</ash-chip></div><code class="muted" style="font-size:11.5px">status="${k}"</code></div>`).join('')}</div>
      <h2 class="sec">Stages</h2><div class="status-grid">${Object.entries(STAGE_META).map(([k, m]) => `<div><div class="row"><ash-stage-icon stage="${k}" boxed></ash-stage-icon><b>${esc(m.name)}</b></div><code class="muted" style="font-size:11.5px">stage="${k}"</code></div>`).join('')}</div>`;
  } else if (which === 'icons') {
    body = `<p class="muted" style="margin-top:16px">Click an icon to copy its name. Use it with <code>${esc({ wc: '<ash-icon name="…">', react: '<Icon name="…" />', vue: '<AshIcon name="…" />', svelte: '<Icon name="…" />' }[fw])}</code>, any <code>icon</code> prop, or <code>icon(name)</code> from <code>@ashvin-ui/icons</code>.</p><div class="icons">${ICON_NAMES.slice().sort().map((n) => `<button type="button" data-icon="${n}" title="Copy ${n}">${ICONS[n]}<span>${n}</span></button>`).join('')}</div>`;
  } else {
    const groups = {};
    for (const t of DATA.tokens) if (/^#|^rgba/.test(t.value)) (groups[t.group] ||= []).push(t);
    body = Object.entries(groups).map(([g, list]) => `<h2 class="sec">${esc(g)}</h2><div class="swatches">${list.map((t) => `<div class="swatch"><i style="background:var(${t.name})"></i><div><code>${t.name}</code><small>${esc(t.value)}</small></div></div>`).join('')}</div>`).join('');
  }
  page.innerHTML = `<div class="wrap"><header class="ph"><h1>${esc(titles[which] || 'Colors')}</h1><p class="lede">${which === 'icons' ? `${ICON_NAMES.length} icons on a 16px grid, drawn in the current text color.` : 'Tokens from @ashvin-ui/styles. Override any of them to theme every component at once.'}</p></header>${body}</div>`;
  for (const b of page.querySelectorAll('[data-icon]')) b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.icon); } catch { /* ignore */ }
    toast(`Copied ${b.dataset.icon}`);
  });
}

function patternPage(id) {
  const p = PATTERNS.find((x) => x.id === id) || PATTERNS[0];
  crumb(['Patterns', p.name]);
  page.innerHTML = `<div class="wrap" style="max-width:1320px"><header class="ph"><h1>${esc(p.name)}</h1><p class="lede">${esc(p.description)}</p></header><div class="pattern"><div class="pattern__body" id="pat"></div></div><h3 class="sub">${FW_NAME()} code</h3><div class="code-block" id="patcode"></div></div>`;
  const html = patternHtml(id);
  $('#pat').innerHTML = html;
  let code = html;
  if (fw !== 'wc') { const spec = patternSpec(id); code = makeConverter(fw, COMPONENTS).convert(spec.markup, spec.tables); }
  $('#patcode').innerHTML = codeBlock(code, { tall: true });
}

/* ---------- toast ---------- */
const toastEl = document.createElement('ash-toast');
document.body.append(toastEl);
function toast(msg) { toastEl.show(msg); }

/* ============================ router ============================ */
function route(opts = {}) {
  const path = location.hash.replace(/^#/, '') || '/intro';
  const parts = path.split('/').filter(Boolean);
  $('#shell').classList.remove('nav-open');
  if (!opts.keepScroll) page.scrollTop = 0;
  if (parts[0] === 'components' && byId[parts[1]]) componentPage(byId[parts[1]], parts[2] || 'docs');
  else if (parts[0] === 'foundations') foundationsPage(parts[1] || 'colors');
  else if (parts[0] === 'patterns') patternPage(parts[1]);
  else if (parts[0] === 'start') startPage();
  else if (parts[0] === 'coverage') coveragePage();
  else introPage();
  setActiveNav('/' + parts.slice(0, 2).join('/'));
  document.title = `${$('#crumb').textContent.split(' / ').pop()} · Ashvin UI Toolkit`;
}

$('#nav').innerHTML = navHtml();
$('#q').addEventListener('input', (e) => { $('#nav').innerHTML = navHtml(e.target.value); setActiveNav('/' + location.hash.replace(/^#\/?/, '').split('/').slice(0, 2).join('/')); });
$('#menuBtn').addEventListener('click', () => $('#shell').classList.toggle('nav-open'));
document.addEventListener('click', async (e) => {
  const f = e.target.closest('[data-fw]');
  if (f) {
    fw = f.dataset.fw;
    store.set('ash-docs-fw', fw);
    for (const b of document.querySelectorAll('[data-fw]')) b.setAttribute('aria-pressed', String(b.dataset.fw === fw));
    const y = page.scrollTop;
    route({ keepScroll: true });
    page.scrollTop = y;
    return;
  }
  const cp = e.target.closest('[data-copy]');
  if (cp) {
    const text = document.getElementById(cp.dataset.copy).textContent;
    try { await navigator.clipboard.writeText(text); cp.textContent = 'Copied'; } catch { cp.textContent = 'Select and copy'; }
    setTimeout(() => (cp.textContent = 'Copy'), 1400);
  }
});
window.addEventListener('hashchange', () => route());
route();
