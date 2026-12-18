import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as R from '../packages/react/src/index.ts';
import { stories, classesOf } from './stories.mjs';

const out = {};
for (const s of stories()) {
  const Comp = R[s.name];
  if (!Comp) { out[s.key] = { error: 'missing component' }; continue; }
  const props = { ...s.args };
  let children = s.text || undefined;
  if (s.id === 'field') children = <input />;
  if (s.id === 'tooltip') children = children || 'x';
  try {
    const html = renderToStaticMarkup(<Comp {...props}>{children}</Comp>);
    out[s.key] = { classes: classesOf(html), html };
  } catch (e) { out[s.key] = { error: String(e && e.stack || e) }; }
}
process.stdout.write(JSON.stringify(out));
