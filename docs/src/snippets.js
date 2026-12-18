/* Code samples for every framework, generated from a story's args. Pure functions, so the
   docs site and the tests share them. Real defaults come from the web component classes. */
export const VUE_MODEL = new Set(['search-field', 'dropdown', 'input', 'textarea', 'select', 'segmented-control', 'assignee-picker', 'stage-tabs', 'filter-panel']);

/** Looks up a web component class by tag; the docs use customElements, tests pass their own. */
let lookup = (tag) => (typeof customElements !== 'undefined' ? customElements.get(tag) : undefined);
export function setClassLookup(fn) { lookup = fn; }

export const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null) || ((a === '' || a == null) && (b === '' || b == null));

export function realDefault(c, prop) {
  const cls = lookup(c.tag);
  const p = cls && cls.props && cls.props[prop.name];
  return p ? p[1] : undefined;
}

export function demoArgs(c, story) {
  const a = {};
  for (const p of c.props) a[p.name] = p.default;
  return Object.assign(a, story ? story.args : {});
}

/** Story args worth showing in code: anything that differs from the component's own default. */
export function shownArgs(c, args) {
  const out = [];
  for (const p of c.props) {
    const v = args[p.name];
    if (v === undefined) continue;
    if (c.tag === 'ash-toast' && p.name === 'inline') continue;
    if (c.tag === 'ash-dialog' && p.name === 'inline') continue;
    if (same(v, realDefault(c, p))) continue;
    out.push([p, v]);
  }
  return out;
}

export function jsLiteral(v, indent = '') {
  const flat = (x) => {
    if (Array.isArray(x)) return '[' + x.map(flat).join(', ') + ']';
    if (x && typeof x === 'object') return '{ ' + Object.entries(x).map(([k, y]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${flat(y)}`).join(', ') + ' }';
    if (typeof x === 'string') return `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    return String(x);
  };
  const one = flat(v);
  if (one.length <= 64 || !Array.isArray(v)) return one;
  const inner = indent + '  ';
  return '[\n' + v.map((x) => inner + flat(x)).join(',\n') + '\n' + indent + ']';
}

export function attrFor(target, p, v, c) {
  let name = p.name;
  if (target === 'vue' && name === 'value' && VUE_MODEL.has(c.id)) name = 'modelValue';
  const html = target === 'wc' || target === 'vue' ? kebab(name) : name;
  const t = p.type;
  if (t === 'boolean') {
    if (v) return html;
    return { wc: `${html}="false"`, react: `${html}={false}`, vue: `:${html}="false"`, svelte: `${html}={false}` }[target];
  }
  if (t === 'number') return { wc: `${html}="${v}"`, react: `${html}={${v}}`, vue: `:${html}="${v}"`, svelte: `${html}={${v}}` }[target];
  if (t === 'json') {
    if (target === 'wc') return `${html}='${JSON.stringify(v).replace(/'/g, '&#39;')}'`;
    const lit = jsLiteral(v, '  ');
    if (target === 'react' || target === 'svelte') return `${html}={${lit}}`;
    return `:${html}="${lit.replace(/"/g, '&quot;')}"`;
  }
  return `${html}="${String(v).replace(/"/g, '&quot;')}"`;
}

export function tagFor(target, c) {
  return { wc: c.tag, react: c.name, vue: 'Ash' + c.name, svelte: c.name }[target];
}

export function snippet(target, c, args, story) {
  const tag = tagFor(target, c);
  const attrs = shownArgs(c, args).map(([p, v]) => attrFor(target, p, v, c));
  // Svelte markup matches React's for simple content, so it falls back to the React sample.
  let over = story && story.fw && (story.fw[target] ?? (target === 'svelte' && typeof story.fw.react === 'string' ? story.fw.react : undefined));
  if (typeof over === 'string') over = { children: over };
  if (over && over.attrs) attrs.push(over.attrs);
  let children = '';
  if (story && story.slot) {
    if (target === 'wc') children = story.slot;
    else if (over && over.children != null) children = over.children;
    else if (!/[<>]/.test(story.slot)) children = story.slot;
  }
  if (target === 'wc' && c.tag === 'ash-toast') attrs.push('open');
  const multi = attrs.join(' ').length > 70 || attrs.some((a) => a.includes('\n'));
  const open = multi ? `<${tag}\n  ${attrs.join('\n  ')}\n` : `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
  if (!children) {
    return target === 'wc' ? `${open}></${tag}>` : `${open}${multi ? '' : ' '}/>`;
  }
  const body = children.length > 60 || children.includes('\n') ? `\n  ${prettySlot(children)}\n` : children;
  return `${open}>${body}</${tag}>`;
}

export function prettySlot(s) {
  return s.replace(/></g, '>\n<').split('\n').map((l) => l.trim()).filter(Boolean).join('\n  ');
}

export function importLine(target, c) {
  if (target === 'wc') return `import '@ashvin-ui/web-components';\nimport '@ashvin-ui/styles/tokens.css';`;
  if (target === 'react') return `import { ${c.name} } from '@ashvin-ui/react';\nimport '@ashvin-ui/styles';`;
  if (target === 'vue') return `import { Ash${c.name} } from '@ashvin-ui/vue';\nimport '@ashvin-ui/styles';`;
  return `<script>\n  import { ${c.name} } from '@ashvin-ui/svelte';\n  import '@ashvin-ui/styles';\n</script>`;
}

export function eventName(target, ev) {
  if (ev === 'click') return { wc: 'click', react: 'onClick', vue: '@click', svelte: 'onclick' }[target];
  return { wc: 'ash-' + kebab(ev), react: 'on' + cap(ev), vue: '@' + kebab(ev), svelte: 'on' + cap(ev) }[target];
}

