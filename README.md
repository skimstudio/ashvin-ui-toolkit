# Ashvin UI Toolkit

The component library for the order clearance app (the Orders list, the order page with its stages and tasks, and the Tasks queue), built four ways from one design:

| Package | What it is |
| --- | --- |
| `@ashvin-ui/styles` | Design tokens (`tokens.css`) and every component's CSS (`components.css`); `index.css` imports both |
| `@ashvin-ui/icons` | 61 SVG icons as strings that draw in `currentColor` |
| `@ashvin-ui/core` | Framework-free logic: status order and labels, stage summaries, selection, sorting, filters |
| `@ashvin-ui/web-components` | Custom elements (`<ash-button>`, `<ash-task-card>`…) with shadow DOM; works anywhere |
| `@ashvin-ui/react` | React 18+ function components with TypeScript types |
| `@ashvin-ui/vue` | Vue 3.5 single-file components with `v-model` |
| `@ashvin-ui/svelte` | Svelte 5 components (runes) with bindable values and snippet slots |

All four render the same markup and class names from the shared stylesheet, so they look identical. `npm test` proves it (see below).

## Browse the components

Open `docs/dist/index.html` in a browser. It's one self-contained page, Storybook style: every component with live examples, a playground with controls and an event log, code samples, the props/events API, and the source. Pick Web Components, React, Vue or Svelte in the top right and the whole site follows it: code samples, prop and event names, setup steps, source, and the full-screen patterns (converted to that framework's code). It also has foundations (colors, type, shape, status system, icons), whole-screen patterns, and a coverage table mapping every part of the app to its components.

Rebuild it with `npm run docs`.

## Quick start

```bash
npm install                 # installs the workspace and build tools
npm run build               # builds every package
npm test                    # renders every story in all four frameworks and compares them
npm run docs                # rebuilds docs/dist/index.html
```

### Web components

```js
import '@ashvin-ui/styles/tokens.css';
import '@ashvin-ui/web-components';
```
```html
<ash-split-button label="Re-request" items='[{"label":"Appeal","value":"appeal"}]'></ash-split-button>
<script>document.querySelector('ash-split-button').addEventListener('ash-select', (e) => console.log(e.detail.value));</script>
```
No build step? Load `packages/web-components/dist/ashvin-ui.js` as a module.

### React
```jsx
import '@ashvin-ui/styles';
import { TaskCard } from '@ashvin-ui/react';

<TaskCard status="rej" heading="Prior auth" reason="Denied on 2 items" action="Re-request"
  menu={[{ label: 'Appeal', value: 'appeal' }]} assignee="M. Ruiz" onSelect={({ value }) => …} />
```

### Vue
```js
import '@ashvin-ui/styles';
import AshvinUI from '@ashvin-ui/vue';
app.use(AshvinUI); // or import { AshTaskCard } from '@ashvin-ui/vue'
```
```vue
<AshStageTabs v-model="stage" :stages="stages" />
```

### Svelte
```svelte
<script>
  import '@ashvin-ui/styles';
  import { StageTabs } from '@ashvin-ui/svelte';
  let stage = $state('dc');
</script>

<StageTabs {stages} bind:value={stage} onChange={({ value }) => track(value)} />
```

## Conventions

- **Same props everywhere.** Names match across frameworks (kebab-case attributes for web components). In Vue the `value` prop is `modelValue` so `v-model` works.
- **Same event payloads everywhere.** Every event carries an object such as `{ value }`. Names differ only to fit each framework and never collide with DOM events: `ash-change` (web components), `onChange` (React and Svelte), `@change` (Vue). Vue also supports `v-model`; Svelte supports `bind:value`, `bind:checked`, `bind:collapsed`, `bind:open` and `bind:selected`.
- **Theming.** Override any `--ash-*` custom property; they reach inside the web components' shadow roots too.
- **Shared logic.** Anything with rules (status order, stage tab summaries, filter chips, selection state) lives in `@ashvin-ui/core`, so the frameworks can't drift.

## Repository layout

```
packages/
  styles/            tokens.css, components.css, index.css
  icons/             index.js (+ types)
  core/              index.js (+ types)
  web-components/    src/base.js, src/components.js, src/index.js → dist/ashvin-ui.js
  react/             src/*.tsx → dist (tsc)
  vue/               src/components/*.vue → dist (vite)
  svelte/            src/lib/*.svelte (shipped as source, checked with svelte-check)
docs/
  src/catalog.js     every component: props, events, slots, stories (drives docs and tests)
  src/app.js         the docs site; src/patterns.js whole screens; src/snippets.js code generation
  dist/index.html    the built site
scripts/             build.mjs, build-docs.mjs, sync-styles.mjs, test.mjs
tests/               render harnesses for each framework and the browser checks
```

## Tests

`npm test` builds everything, then for each of the 102 stories in the catalog:

- server-renders it with React, Vue and Svelte (the Svelte versions are built from the docs' own generated code samples, so the samples are checked too),
- renders it with the web components in Chromium,
- and fails if any framework produces a different set of component classes.

It also compiles every code sample on the docs site (each story and each pattern page) in React, Vue and Svelte.

It also runs interaction checks on the web components: menus open, close on Escape and outside clicks, split buttons and filters fire the right events, table selection and sorting, dialog Escape, stage tab arrow keys, and inputs keeping focus while typing. The browser step needs Chromium; set `CHROMIUM_PATH` if Playwright's isn't found.

## Adding a component

1. Add its CSS to `packages/styles/components.css` (shared by everything).
2. Implement it in `web-components/src/components.js`, `react/src`, `vue/src/components`, `svelte/src/lib`, and export it.
3. Add a catalog entry with props, events and stories in `docs/src/catalog.js`.
4. `npm test` and `npm run docs`.
