import { defineComponent, h, ref, onBeforeUnmount, watch, nextTick, type PropType, type Ref } from 'vue';
import { ICONS } from '@ashvin-ui/icons';

export const cx = (...parts: unknown[]) => parts.flat().filter(Boolean).join(' ');

export interface MenuItem { label?: string; value?: string; hint?: string | number; selected?: boolean; danger?: boolean; heading?: string; separator?: boolean }

/** Inline SVG from @ashvin-ui/icons. Decorative. */
export const AshSvg = defineComponent({
  name: 'AshSvg',
  props: { name: { type: String, required: true }, cls: { type: String, default: '' } },
  setup(props) {
    return () => {
      const svg = (ICONS as Record<string, string>)[props.name];
      if (!svg) return null;
      return h('span', { class: props.cls || undefined, style: props.cls ? undefined : 'display:contents', 'aria-hidden': 'true', innerHTML: svg });
    };
  }
});

/** Popover open state that closes on a click outside `root` or on Escape. */
export function usePopover(initial = false, onChange?: (open: boolean) => void) {
  const open = ref(initial);
  const root: Ref<HTMLElement | null> = ref(null);
  const trigger: Ref<HTMLElement | null> = ref(null);
  const down = (e: PointerEvent) => { if (root.value && !root.value.contains(e.target as Node)) set(false); };
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { set(false); trigger.value?.focus(); } };
  function set(v: boolean) {
    if (open.value === v) return;
    open.value = v;
    onChange?.(v);
  }
  watch(open, (v) => {
    if (typeof document === 'undefined') return;
    if (v) { document.addEventListener('pointerdown', down, true); document.addEventListener('keydown', key); }
    else { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key); }
  }, { immediate: true });
  onBeforeUnmount(() => {
    if (typeof document === 'undefined') return;
    document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key);
  });
  return { open, root, trigger, set, toggle: () => set(!open.value) };
}

/** The menu list used by every popover menu. Focuses its first item and handles arrow keys. */
export const AshMenuPanel = defineComponent({
  name: 'AshMenuPanel',
  props: { items: { type: Array as PropType<MenuItem[]>, required: true }, label: { type: String, default: '' } },
  emits: ['select'],
  setup(props, { emit }) {
    const el = ref<HTMLElement | null>(null);
    nextTick(() => el.value?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus());
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const all = Array.from(el.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
      const i = all.indexOf(document.activeElement as HTMLButtonElement);
      all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
    };
    return () => h('div', { class: 'ash-menu__panel', role: 'menu', 'aria-label': props.label || undefined, ref: el, onKeydown },
      props.items.map((it, i) => {
        if (it.separator) return h('hr', { key: i, class: 'ash-menu__sep' });
        if (it.heading) return h('div', { key: i, class: 'ash-menu__heading', role: 'presentation' }, it.heading);
        return h('button', {
          key: i, type: 'button', role: 'menuitem', class: cx('ash-menu__item', it.selected && 'is-selected', it.danger && 'is-danger'),
          'aria-current': it.selected ? 'true' : undefined, onClick: () => emit('select', it.value ?? '')
        }, [h('span', { class: 'ash-menu__label' }, it.label), it.hint != null && it.hint !== '' ? h('span', { class: 'ash-menu__hint' }, String(it.hint)) : null]);
      }));
  }
});
