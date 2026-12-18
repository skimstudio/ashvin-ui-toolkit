import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import * as V from '../packages/vue/src/index';
import { stories, classesOf } from './stories.mjs';
import { VUE_MODEL } from '../docs/src/snippets.js';

export async function run() {
  const out: Record<string, unknown> = {};
  for (const s of stories()) {
    const Comp = (V as Record<string, any>)['Ash' + s.name];
    if (!Comp) { out[s.key] = { error: 'missing component' }; continue; }
    const props: Record<string, unknown> = { ...s.args };
    if (VUE_MODEL.has(s.id) && 'value' in props) { props.modelValue = props.value; delete props.value; }
    const slots: Record<string, () => unknown> = {};
    if (s.text) slots.default = () => s.text;
    if (s.id === 'field') slots.default = () => h('input');
    if (s.id === 'tooltip' && !s.text) slots.default = () => 'x';
    try {
      const html = await renderToString(createSSRApp({ render: () => h(Comp, props, slots) }));
      out[s.key] = { classes: classesOf(html), html };
    } catch (e: any) { out[s.key] = { error: String(e?.stack || e) }; }
  }
  return out;
}
