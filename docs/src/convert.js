/* Turns web component markup (the Patterns pages) into React, Vue or Svelte code, using the catalog
   to know each prop's type. Supports {{field}} placeholders and {{#field}}…{{/field}} / {{^field}}…{{/field}}
   sections in data table cell templates, which become each framework's bindings and conditionals. */
import { kebab, cap, jsLiteral, VUE_MODEL } from './snippets.js';

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const VOID = new Set(['input', 'br', 'hr', 'img']);
const SLOT_PROP = { brand: 'brandSlot' };

function parse(html) {
  const marked = html
    .replace(/\{\{#(\w+)\}\}/g, '<x-if data-f="$1">')
    .replace(/\{\{\^(\w+)\}\}/g, '<x-unless data-f="$1">')
    .replace(/\{\{\/(\w+)\}\}/g, (_, f) => `</x-sec-${f}>`);
  // close tags for sections: normalise to a generic close the parser understands
  const fixed = marked.replace(/<\/x-sec-\w+>/g, (m, off, s) => {
    const before = s.slice(0, off);
    const lastIf = Math.max(before.lastIndexOf('<x-if'), before.lastIndexOf('<x-unless'));
    return before.lastIndexOf('<x-unless') === lastIf ? '</x-unless>' : '</x-if>';
  });
  return new DOMParser().parseFromString(`<body>${fixed}</body>`, 'text/html').body;
}

const PLACE = /^\{\{(\w+)\}\}$/;

export function makeConverter(fw, COMPONENTS) {
  const byTag = Object.fromEntries(COMPONENTS.map((c) => [c.tag, c]));
  const consts = [];
  const used = new Map();
  const imports = new Set();

  function hoist(component, prop, value) {
    const key = JSON.stringify(value);
    for (const c of consts) if (c.key === key) return c.name;
    const id = camel(component.id === 'rail' ? 'collapsed-rail' : component.id);
    let base = id.endsWith(cap(prop)) ? id : id + cap(prop);
    let name = base, n = 2;
    while (used.has(name)) name = base + n++;
    used.set(name, true);
    consts.push({ name, key, value });
    return name;
  }

  const expr = (f) => `row.${f}`;
  const textWithPlaceholders = (t) => {
    if (fw === 'vue') return t.replace(/\{\{(\w+)\}\}/g, (_, f) => `{{ ${expr(f)} }}`);
    return t.replace(/\{\{(\w+)\}\}/g, (_, f) => `{${expr(f)}}`);
  };

  function componentAttrs(el, c) {
    const out = [];
    for (const a of el.attributes) {
      if (['slot', 'id', 'data-table'].includes(a.name)) continue;
      let name = camel(a.name);
      const p = c.props.find((x) => x.name === name);
      if (!p) continue;
      if (fw === 'vue' && name === 'value' && VUE_MODEL.has(c.id)) name = 'modelValue';
      const attr = fw === 'vue' ? kebab(name) : name;
      const m = a.value.match(PLACE);
      if (m) { out.push(fw === 'vue' ? `:${attr}="${expr(m[1])}"` : `${attr}={${expr(m[1])}}`); continue; }
      if (p.type === 'boolean') {
        const v = a.value !== 'false';
        out.push(v ? attr : fw === 'vue' ? `:${attr}="false"` : `${attr}={false}`);
      } else if (p.type === 'number') {
        out.push(fw === 'vue' ? `:${attr}="${a.value}"` : `${attr}={${a.value}}`);
      } else if (p.type === 'json') {
        let v;
        try { v = JSON.parse(a.value); } catch { v = a.value; }
        let lit = jsLiteral(v);
        if (lit.length > 48) lit = hoist(c, name, v);
        if (fw === 'vue') out.push(`:${attr}="${lit.replace(/"/g, '&quot;')}"`);
        else out.push(fw === 'svelte' && lit === attr ? `{${attr}}` : `${attr}={${lit}}`);
      } else {
        out.push(`${attr}="${a.value.replace(/"/g, '&quot;')}"`);
      }
    }
    return out;
  }

  function styleObject(css) {
    const parts = css.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
      const i = d.indexOf(':');
      const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
      const key = k.startsWith('--') ? `'${k}'` : camel(k);
      return `${key}: ${/^-?\d+(\.\d+)?$/.test(v) ? v : `'${v.replace(/'/g, "\\'")}'`}`;
    });
    return `{{ ${parts.join(', ')} }}`;
  }

  function plainAttrs(el) {
    return [...el.attributes].map((a) => {
      if (fw === 'react' && a.name === 'style') return `style=${styleObject(a.value)}`;
      if (fw === 'react' && a.name === 'class') return `className="${a.value}"`;
      const m = a.value.match(PLACE);
      if (m) return fw === 'vue' ? `:${a.name}="${expr(m[1])}"` : `${a.name}={${expr(m[1])}}`;
      return `${a.name}="${a.value.replace(/"/g, '&quot;')}"`;
    });
  }

  const pad = (d) => '  '.repeat(d);

  function tagLine(name, attrs, depth, selfClose) {
    const end = selfClose ? (fw === 'wc' ? `></${name}>` : ' />') : '>';
    const one = `<${name}${attrs.length ? ' ' + attrs.join(' ') : ''}${end}`;
    if (one.length + depth * 2 <= 100 && !attrs.some((a) => a.includes('\n'))) return one;
    return `<${name}\n${attrs.map((a) => pad(depth + 1) + a.replace(/\n/g, '\n' + pad(depth + 1))).join('\n')}\n${pad(depth)}${selfClose ? '/>' : '>'}`;
  }

  function wrapBlock(open, close, inner, depth) {
    const flat = inner.map((s) => s.trim()).join('');
    if (!inner.length) return open + close;
    if (!flat.includes('\n') && (open + flat + close).length + depth * 2 <= 100 && !inner.some((s) => s.includes('\n'))) return open + flat + close;
    return `${open}\n${inner.filter((s) => s.trim()).map((s) => pad(depth + 1) + s.trim()).join('\n')}\n${pad(depth)}${close}`;
  }

  function nodes(list, depth) {
    const out = [];
    for (const n of list) {
      const s = node(n, depth);
      if (s != null && s !== '') out.push(s);
    }
    return out;
  }

  function node(n, depth) {
    if (n.nodeType === 3) {
      const t = n.textContent.replace(/\s+/g, ' ');
      if (!t.trim()) return t.includes(' ') && n.previousSibling && n.nextSibling ? ' ' : '';
      return textWithPlaceholders(t);
    }
    if (n.nodeType !== 1) return '';
    const tag = n.tagName.toLowerCase();
    if (tag === 'x-if' || tag === 'x-unless') {
      const f = n.dataset.f, neg = tag === 'x-unless';
      const inner = nodes(n.childNodes, depth + 1);
      if (fw === 'react') return wrapBlock(`{${neg ? '!' : ''}${expr(f)} && (${inner.length > 1 ? '<>' : ''}`, `${inner.length > 1 ? '</>' : ''})}`, inner, depth);
      if (fw === 'vue') return wrapBlock(`<template v-if="${neg ? '!' : ''}${expr(f)}">`, '</template>', inner, depth);
      return wrapBlock(`{#if ${neg ? '!' : ''}${expr(f)}}`, '{/if}', inner, depth);
    }
    const c = byTag[tag];
    if (!c) {
      const attrs = plainAttrs(n);
      if (VOID.has(tag)) return tagLine(tag, attrs, depth, true).replace(/ \/>$/, fw === 'react' ? ' />' : ' />');
      return wrapBlock(tagLine(tag, attrs, depth, false), `</${tag}>`, nodes(n.childNodes, depth + 1), depth);
    }
    if (n.dataset.table && tables[n.dataset.table]) return table(n, c, depth);
    const name = fw === 'vue' ? 'Ash' + c.name : c.name;
    imports.add(name);
    const attrs = componentAttrs(n, c);
    const slotted = {};
    const rest = [];
    for (const ch of n.childNodes) {
      const s = ch.nodeType === 1 && ch.getAttribute('slot');
      if (s) (slotted[s] ||= []).push(ch);
      else rest.push(ch);
    }
    const inner = nodes(rest, depth + 1);
    if (fw === 'react') {
      for (const [s, list] of Object.entries(slotted)) {
        const parts = nodes(list, depth + 2);
        const body = parts.length > 1 ? wrapBlock('<>', '</>', parts, depth + 1) : parts[0];
        attrs.push(`${SLOT_PROP[s] || s}={${body}}`);
      }
    } else {
      const blocks = [];
      for (const [s, list] of Object.entries(slotted)) {
        const parts = nodes(list, depth + 2);
        blocks.push(fw === 'vue' ? wrapBlock(`<template #${s}>`, '</template>', parts, depth + 1) : wrapBlock(`{#snippet ${SLOT_PROP[s] || s}()}`, '{/snippet}', parts, depth + 1));
      }
      inner.unshift(...blocks);
    }
    if (!inner.filter((s) => s.trim()).length) return tagLine(name, attrs, depth, true);
    return wrapBlock(tagLine(name, attrs, depth, false), `</${name}>`, inner, depth);
  }

  let tables = {};
  const seenCols = new Set();
  function table(n, c, depth) {
    const t = tables[n.dataset.table];
    const name = fw === 'vue' ? 'Ash' + c.name : c.name;
    imports.add(name);
    const tname = n.dataset.table;
    const rowsName = tname;
    // Tables that share a column spec share one constant.
    const shared = Object.entries(tables).find(([k, other]) => other.columns === t.columns && seenCols.has(k));
    const colsName = (shared ? shared[0] : tname) + 'Columns';
    const firstUse = !shared;
    seenCols.add(tname);
    const cols = t.columns.map(({ template, ...rest }) => rest);
    consts.push({ name: rowsName, key: '#rows' + tname, value: t.rows });
    const attrs = componentAttrs(n, c).filter((a) => !/^:?(columns|rows)\b|^\{(columns|rows)\}/.test(a));
    if (fw === 'react') {
      const lines = t.columns.map((col) => {
        const { template, ...rest } = col;
        let lit = jsLiteral(rest);
        if (template) {
          const body = nodes(parse(template).childNodes, 2);
          const jsx = body.length > 1 ? wrapBlock('<>', '</>', body, 1) : body[0];
          lit = lit.replace(/ \}$/, `, render: (row) => (\n    ${jsx.trim()}\n  ) }`);
        }
        return '  ' + lit;
      });
      if (firstUse) consts.push({ name: colsName, key: '#cols' + tname, raw: `[\n${lines.join(',\n')}\n]` });
      return tagLine(name, [`columns={${colsName}}`, `rows={${rowsName}}`, ...attrs], depth, true);
    }
    if (firstUse) consts.push({ name: colsName, key: '#cols' + tname, value: cols });
    const templated = t.columns.filter((col) => col.template);
    const plain = fw === 'vue' ? [`:columns="${colsName}"`, `:rows="${rowsName}"`] : [`columns={${colsName}}`, `rows={${rowsName}}`];
    if (!templated.length) return tagLine(name, [...plain, ...attrs], depth, true);
    if (fw === 'vue') {
      const slots = templated.map((col) => wrapBlock(`<template #cell-${col.key}="{ row }">`, '</template>', nodes(parse(col.template).childNodes, depth + 2), depth + 1));
      return wrapBlock(tagLine(name, [`:columns="${colsName}"`, `:rows="${rowsName}"`, ...attrs], depth, false), `</${name}>`, slots, depth);
    }
    // svelte: one cell snippet that switches on the column
    const branches = templated.map((col, i) => `${i ? '{:else if' : '{#if'} col.key === '${col.key}'}\n${nodes(parse(col.template).childNodes, depth + 3).map((s) => pad(depth + 3) + s.trim()).join('\n')}`);
    const snippet = `{#snippet cell(row, col)}\n${pad(depth + 2)}${branches.join('\n' + pad(depth + 2))}\n${pad(depth + 2)}{:else}{row[col.key]}{/if}\n${pad(depth + 1)}{/snippet}`;
    return `${tagLine(name, [`columns={${colsName}}`, `rows={${rowsName}}`, ...attrs], depth, false)}\n${pad(depth + 1)}${snippet}\n${pad(depth)}</${name}>`;
  }

  return {
    convert(markup, tableSpecs = {}) {
      tables = tableSpecs;
      const body = nodes(parse(markup).childNodes, fw === 'react' ? 3 : fw === 'vue' ? 1 : 0).filter((s) => s.trim());
      const decl = consts.map((c) => `const ${c.name} = ${c.raw ?? jsLiteral(c.value)};`).join('\n');
      const list = [...imports].sort().join(', ');
      if (fw === 'react') {
        return `import { ${list} } from '@ashvin-ui/react';\nimport '@ashvin-ui/styles';\n\n${decl}${decl ? '\n\n' : ''}export function Screen() {\n  return (\n    <>\n${body.map((s) => '      ' + s.trim()).join('\n')}\n    </>\n  );\n}`;
      }
      if (fw === 'vue') {
        return `<script setup>\nimport { ${list} } from '@ashvin-ui/vue';\nimport '@ashvin-ui/styles';\n${decl ? '\n' + decl + '\n' : ''}</script>\n\n<template>\n${body.map((s) => '  ' + s.trim()).join('\n')}\n</template>`;
      }
      return `<script>\n  import { ${list} } from '@ashvin-ui/svelte';\n  import '@ashvin-ui/styles';\n${decl ? '\n' + decl.split('\n').map((l) => '  ' + l).join('\n') + '\n' : ''}</script>\n\n${body.map((s) => s.trim()).join('\n')}`;
    }
  };
}
