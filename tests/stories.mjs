// Shared story list for the render tests: every catalog story with its demo args.
// Complex slot markup is left out so all four frameworks render the same tree; plain-text slots stay.
import { COMPONENTS } from '../docs/src/catalog.js';

export function stories() {
  const out = [];
  for (const c of COMPONENTS) {
    c.stories.forEach((s, i) => {
      const args = {};
      for (const p of c.props) args[p.name] = p.default;
      Object.assign(args, s.args);
      for (const k of Object.keys(args)) if (args[k] === undefined) delete args[k];
      if (c.id === 'toast') { args.inline = true; args.duration = 0; args.open = true; }
      if (c.id === 'dialog') { args.inline = true; args.open = true; }
      if (c.id === 'menu' || c.id === 'filter-panel') args.open = false; // popovers are checked in the browser test
      const text = s.slot && !/[<>]/.test(s.slot) ? s.slot : '';
      out.push({ key: `${c.id}#${i}`, id: c.id, name: c.name, tag: c.tag, props: c.props, args, text, story: { ...s, slot: text, fw: undefined } });
    });
  }
  return out;
}

/** Sorted ash-* class names found in an HTML string. */
export function classesOf(html) {
  const set = new Set();
  for (const m of html.matchAll(/class="([^"]*)"/g)) for (const t of m[1].split(/\s+/)) if (t.startsWith('ash-')) set.add(t);
  return [...set].sort();
}
