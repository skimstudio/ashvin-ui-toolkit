// Server-renders every story with Svelte. The components come from tests/.out/svelte-stories, which
// scripts/test.mjs writes from the docs' generated Svelte code samples, so the samples are checked too.
import { render } from 'svelte/server';
import { STORIES } from './.out/svelte-stories/index.js';
import { classesOf } from './stories.mjs';

export function run() {
  const out = {};
  for (const [key, Comp, source] of STORIES) {
    try {
      const html = render(Comp).body;
      out[key] = { classes: classesOf(html), html };
    } catch (e) { out[key] = { error: String((e && e.stack) || e).slice(0, 600), source }; }
  }
  return out;
}
