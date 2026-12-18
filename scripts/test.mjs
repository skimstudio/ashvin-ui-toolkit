// Renders every catalog story in all four frameworks and checks they produce the same component markup
// (the same ash-* classes), then runs interaction checks on the web components in Chromium.
// Usage: npm test   (needs a Chromium; set CHROMIUM_PATH if Playwright's isn't found)
import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = join(root, 'tests/.out');
mkdirSync(tmp, { recursive: true });
const sh = (cmd) => execSync(cmd, { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28 }).toString();
let failures = 0;
const fail = (msg) => { failures++; console.log('  ✗ ' + msg); };

console.log('Building');
sh('node scripts/build.mjs');
sh('node scripts/build-docs.mjs');

// Real defaults per tag, read from the web component classes (with a stub DOM so the module loads in Node).
globalThis.HTMLElement ??= class {};
const wc = await import(pathToFileURL(join(root, 'packages/web-components/src/components.js')));
const defaults = {};
const kebabTag = (n) => 'ash-' + n.slice(3).replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();
for (const [name, cls] of Object.entries(wc)) if (cls.props) defaults[kebabTag(name)] = cls.props;

const results = {};

console.log('React (server render)');
await build({ entryPoints: [join(root, 'tests/react-render.jsx')], bundle: true, platform: 'node', format: 'esm', outfile: join(tmp, 'react.mjs'), jsx: 'automatic', external: ['react', 'react-dom'], logLevel: 'error' });
results.react = JSON.parse(sh(`node ${join(tmp, 'react.mjs')}`));

console.log('Vue (server render)');
{
  const { build: viteBuild } = await import('vite');
  const vue = (await import('@vitejs/plugin-vue')).default;
  await viteBuild({ configFile: false, root, logLevel: 'error', plugins: [vue()],
    build: { ssr: join(root, 'tests/vue-render.ts'), outDir: join(tmp, 'vue'), emptyOutDir: true, rollupOptions: { output: { format: 'es' } } } });
}
results.vue = await (await import(pathToFileURL(join(tmp, 'vue/vue-render.js')))).run();

console.log('Svelte (server render, components from the docs code samples)');
{
  const { snippet, setClassLookup } = await import(pathToFileURL(join(root, 'docs/src/snippets.js')));
  const { stories } = await import(pathToFileURL(join(root, 'tests/stories.mjs')));
  const { COMPONENTS } = await import(pathToFileURL(join(root, 'docs/src/catalog.js')));
  setClassLookup((tag) => defaults[tag] && { props: defaults[tag] });
  const dir = join(tmp, 'svelte-stories');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const index = [];
  stories().forEach((s, i) => {
    const c = COMPONENTS.find((x) => x.id === s.id);
    let markup = snippet('svelte', c, s.args, s.story);
    if (s.id === 'toast' || s.id === 'dialog') markup = markup.replace(`<${c.name}`, `<${c.name} inline`);
    if (s.id === 'field') markup = markup.replace(/ \/>$/, '><input /></Field>');
    if (s.id === 'tooltip' && !s.text) markup = markup.replace(/ \/>$/, '>x</Tooltip>');
    const source = `<script>\n  import { ${c.name} } from '../../../packages/svelte/src/index.js';\n</script>\n${markup}\n`;
    writeFileSync(join(dir, `S${i}.svelte`), source);
    index.push(`import S${i} from './S${i}.svelte';`);
  });
  index.push(`export const STORIES = [${stories().map((s, i) => `[${JSON.stringify(s.key)}, S${i}, ${JSON.stringify(readFileSync(join(dir, `S${i}.svelte`), 'utf8'))}]`).join(',\n')}];`);
  writeFileSync(join(dir, 'index.js'), index.join('\n'));
  const { build: viteBuild } = await import('vite');
  const { svelte } = await import('@sveltejs/vite-plugin-svelte');
  await viteBuild({ configFile: false, root, logLevel: 'error', plugins: [svelte({ compilerOptions: { warningFilter: () => false } })],
    build: { ssr: join(root, 'tests/svelte-render.js'), outDir: join(tmp, 'svelte'), emptyOutDir: true, rollupOptions: { output: { format: 'es' } } },
    ssr: { noExternal: true } });
  results.svelte = (await import(pathToFileURL(join(tmp, 'svelte/svelte-render.js')))).run();
}

console.log('Web components (Chromium)');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const { chromium } = await import('playwright-core');
const candidates = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
await page.goto(`http://localhost:${port}/tests/wc-render.html`);
await page.waitForFunction('window.result', null, { timeout: 30000 });
const wcResult = await page.evaluate('window.result');
results.wc = wcResult.stories;
await browser.close();
server.close();

// ---- code samples compile: every story snippet, and every pattern page, in React, Vue and Svelte ----
console.log('Docs code samples (compile)');
const codeFailures = [];
{
  const { transform } = await import('esbuild');
  const { parse: parseSfc, compileScript } = await import('@vue/compiler-sfc');
  const { compile: compileSvelte } = await import('svelte/compiler');
  const check = async (fwk, code, label) => {
    try {
      if (fwk === 'react') await transform(code, { loader: 'jsx', jsx: 'automatic' });
      else if (fwk === 'vue') { const { descriptor, errors } = parseSfc(code); if (errors.length) throw errors[0]; compileScript(descriptor, { id: 'x', inlineTemplate: true }); }
      else compileSvelte(code, { generate: 'server' });
    } catch (e) { codeFailures.push(`${fwk} ${label}: ${String(e.message || e).split('\n')[0]}`); }
  };
  const { snippet } = await import(pathToFileURL(join(root, 'docs/src/snippets.js')));
  const { COMPONENTS } = await import(pathToFileURL(join(root, 'docs/src/catalog.js')));
  let n = 0;
  for (const c of COMPONENTS) for (const [i, st] of c.stories.entries()) {
    const args = {}; for (const p of c.props) args[p.name] = p.default; Object.assign(args, st.args);
    for (const fwk of ['react', 'vue', 'svelte']) {
      const code = snippet(fwk, c, args, st);
      const wrapped = fwk === 'react' ? `const x = (<>${code}</>);` : fwk === 'vue' ? `<script setup>\nconst x = 0;\n</script>\n<template>${code}</template>` : code;
      await check(fwk, wrapped, `${c.id}#${i}`); n++;
    }
  }
  // Pattern pages are converted in the browser (they need a DOM parser).
  const browser2 = await chromium.launch(executablePath ? { executablePath } : {});
  const p2 = await browser2.newPage();
  await p2.goto(pathToFileURL(join(root, 'docs/dist/index.html')).href);
  for (const fwk of ['react', 'vue', 'svelte']) {
    await p2.click(`[data-fw="${fwk}"]`);
    for (const pid of ['orders-row', 'order-page', 'tasks-screen', 'edit-item']) {
      await p2.evaluate((h) => (location.hash = h), `/patterns/${pid}`);
      await p2.waitForTimeout(120);
      await check(fwk, await p2.innerText('#patcode pre'), `pattern ${pid}`); n++;
    }
  }
  await browser2.close();
  console.log(`${n - codeFailures.length}/${n} code samples compile`);
}

// ---- compare ----
const keys = Object.keys(results.wc);
console.log(`\n${keys.length} stories × 4 frameworks`);
for (const fw of ['react', 'vue', 'svelte']) {
  for (const k of keys) {
    const r = results[fw][k];
    if (!r) { fail(`${fw} ${k}: not rendered`); continue; }
    if (r.error) { fail(`${fw} ${k}: ${r.error.split('\n')[0]}`); continue; }
    const a = results.wc[k].classes.join(' '), b = r.classes.join(' ');
    if (a !== b) {
      const A = new Set(results.wc[k].classes), B = new Set(r.classes);
      fail(`${fw} ${k}: classes differ. only in WC: [${[...A].filter((x) => !B.has(x))}] only in ${fw}: [${[...B].filter((x) => !A.has(x))}]`);
    }
  }
}
for (const [name, ok] of wcResult.checks) if (!ok) fail(`interaction: ${name}`);
for (const f of codeFailures) fail(`code sample: ${f}`);
for (const e of pageErrors) fail(`page error: ${e}`);
console.log(`${wcResult.checks.filter((c) => c[1]).length}/${wcResult.checks.length} interaction checks passed`);
console.log(failures ? `\n${failures} failure(s)` : '\nAll frameworks render every story identically.');
process.exit(failures ? 1 : 0);
