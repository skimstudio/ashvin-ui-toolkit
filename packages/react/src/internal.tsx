import * as React from 'react';
import { ICONS } from '@ashvin-ui/icons';
import { STATUS_META, STAGE_META, initials, type Status, type StageId } from '@ashvin-ui/core';

export const cx = (...parts: unknown[]) => parts.flat().filter(Boolean).join(' ');

/** Value that is controlled when `value` is passed and internal otherwise. */
export function useControllable<T>(value: T | undefined, initial: T): [T, (v: T) => void] {
  const [inner, setInner] = React.useState<T>(initial);
  const controlled = value !== undefined;
  return [controlled ? (value as T) : inner, (v: T) => { if (!controlled) setInner(v); }];
}

/** Open state for a popover: closes on a click outside `ref` or on Escape. */
export function usePopover(open?: boolean, onOpenChange?: (d: { open: boolean }) => void) {
  const [isOpen, setInner] = useControllable<boolean>(open, false);
  const ref = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const set = React.useCallback((v: boolean) => { setInner(v); onOpenChange?.({ open: v }); }, [setInner, onOpenChange]);
  React.useEffect(() => {
    if (!isOpen) return;
    const down = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) set(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { set(false); triggerRef.current?.focus(); } };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key); };
  }, [isOpen, set]);
  return { isOpen, setOpen: set, ref, triggerRef };
}

export type IconName = keyof typeof ICONS | string;

/** Inline SVG from @ashvin-ui/icons. Decorative unless given a label. */
export function Svg({ name, className }: { name: IconName; className?: string }) {
  const svg = ICONS[name as keyof typeof ICONS];
  if (!svg) return null;
  return <span className={className} aria-hidden="true" style={className ? undefined : { display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export interface MenuItem {
  label?: string;
  value?: string;
  hint?: string | number;
  selected?: boolean;
  danger?: boolean;
  heading?: string;
  separator?: boolean;
}

export function MenuPanel({ items, label, onSelect }: { items: MenuItem[]; label?: string; onSelect: (value: string) => void }) {
  const panel = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { panel.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus(); }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const all = Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
  };
  return (
    <div className="ash-menu__panel" role="menu" aria-label={label} ref={panel} onKeyDown={onKeyDown}>
      {items.map((it, i) => {
        if (it.separator) return <hr key={i} className="ash-menu__sep" />;
        if (it.heading) return <div key={i} className="ash-menu__heading" role="presentation">{it.heading}</div>;
        return (
          <button key={i} type="button" role="menuitem" className={cx('ash-menu__item', it.selected && 'is-selected', it.danger && 'is-danger')}
            aria-current={it.selected || undefined} onClick={() => onSelect(it.value ?? '')}>
            <span className="ash-menu__label">{it.label}</span>
            {it.hint != null && it.hint !== '' && <span className="ash-menu__hint">{it.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* small shared renderers */
export function statusIconEl(status: Status, size: 'sm' | 'md' | 'lg' = 'md', label?: string) {
  const meta = STATUS_META[status] ?? STATUS_META.idle;
  return (
    <span className={cx('ash-status', `ash-status--${status}`, size !== 'md' && `ash-status--${size}`)} role="img" aria-label={label || meta.label}>
      <Svg name={meta.icon} />
    </span>
  );
}

export function stageIconEl(stage: StageId, boxed = false) {
  const meta = STAGE_META[stage] ?? STAGE_META.qual;
  return <span className={cx('ash-stage-icon', boxed && 'ash-stage-icon--boxed')} title={meta.name}><Svg name={meta.icon} /></span>;
}

export function avatarEl(name: string, variant: 'person' | 'unassigned' | 'ashvin' = 'person', size: 'sm' | 'md' = 'sm') {
  const label = variant === 'unassigned' ? 'Unassigned' : name;
  return (
    <span className={cx('ash-avatar', size === 'md' && 'ash-avatar--md', variant !== 'person' && `ash-avatar--${variant}`)} role="img" aria-label={label} title={label}>
      {variant === 'unassigned' ? '' : initials(name)}
    </span>
  );
}

export function countEl(value: React.ReactNode, tone = 'neutral', solid = false) {
  return <span className={cx('ash-count', `ash-count--${tone}`, solid && 'ash-count--solid')}>{value}</span>;
}

export function chipEl(label: React.ReactNode, tone = 'neutral', icon?: string) {
  return <span className={cx('ash-chip', `ash-chip--${tone}`)}>{icon && <Svg name={icon} />}{label}</span>;
}

export function timeEl(value: string, since?: string) {
  const tip = since ? `In this stage ${value}, since ${since}` : `In this stage ${value}`;
  return <span className="ash-time" title={tip}><Svg name="clock" /><span>{value}</span></span>;
}
