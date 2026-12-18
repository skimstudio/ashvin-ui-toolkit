import { ICONS } from '@ashvin-ui/icons';

export const cx = (...parts) => parts.flat().filter(Boolean).join(' ');

/** Svelte action for popovers: calls close() on a click outside the node or on Escape. */
export function dismiss(node, params) {
  let p = params;
  const down = (e) => { if (p.open && !node.contains(e.target)) p.close(); };
  const key = (e) => {
    if (p.open && e.key === 'Escape') { p.close(); node.querySelector('[aria-haspopup]')?.focus(); }
  };
  document.addEventListener('pointerdown', down, true);
  document.addEventListener('keydown', key);
  return {
    update(next) { p = next; },
    destroy() { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key); }
  };
}

export const iconSvg = (name) => ICONS[name] ?? '';
