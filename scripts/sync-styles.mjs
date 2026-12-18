// Copies packages/styles/components.css into the web components as a JS string,
// so each shadow root can adopt the exact same stylesheet.
import { readFileSync, writeFileSync } from 'node:fs';
const css = readFileSync(new URL('../packages/styles/components.css', import.meta.url), 'utf8');
writeFileSync(
  new URL('../packages/web-components/src/styles.js', import.meta.url),
  '/* Generated from packages/styles/components.css by scripts/sync-styles.mjs. Do not edit. */\nexport const componentCss = ' + JSON.stringify(css) + ';\n'
);
console.log('styles synced');
