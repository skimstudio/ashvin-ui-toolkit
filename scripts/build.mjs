// Builds every package: styles sync, web component bundle, React (tsc), Vue (vite). Svelte ships its .svelte sources, checked with svelte-check.
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const run = (cmd) => execSync(cmd, { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
run('node scripts/sync-styles.mjs');
run('npx esbuild packages/web-components/src/index.js --bundle --format=esm --outfile=packages/web-components/dist/ashvin-ui.js --log-level=warning');
run('npx tsc -p packages/react/tsconfig.json');
run('npx vite build --config packages/vue/vite.config.js --logLevel error');
run('npx svelte-check --workspace packages/svelte --fail-on-warnings --output machine');
