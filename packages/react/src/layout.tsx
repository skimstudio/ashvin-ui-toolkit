import * as React from 'react';
import {
  STATUS_META, stageTabLine, filterSummary, toggleFilter, activeFilterCount,
  type StageSummary, type Status, type FilterCategory, type FilterValue
} from '@ashvin-ui/core';
import { cx, Svg, MenuPanel, usePopover, useControllable, statusIconEl, avatarEl, countEl, chipEl, timeEl, type MenuItem, type IconName } from './internal.js';
import { Button, SplitButton, Menu, CopyButton } from './actions.js';

/* ---------------- TopNav ---------------- */
export interface NavItem { value: string; label: string }
export interface TopNavProps {
  brand?: string; items: NavItem[]; more?: NavItem[]; value?: string; brandSlot?: React.ReactNode;
  onNavigate?: (detail: { value: string }) => void;
}
export function TopNav({ brand = 'ashvin', items, more = [], value, brandSlot, onNavigate }: TopNavProps) {
  const [v, setV] = useControllable(value, '');
  const pop = usePopover();
  const go = (val: string) => { setV(val); onNavigate?.({ value: val }); };
  const moreActive = more.some((m) => m.value === v);
  return (
    <nav className="ash-nav" aria-label="Main">
      {brandSlot ?? <span className="ash-nav__brand"><Svg name="brand-arc" /><span>{brand}</span></span>}
      {items.map((it) => (
        <button key={it.value} type="button" className={cx('ash-nav__item', it.value === v && 'is-active')} aria-current={it.value === v ? 'page' : undefined} onClick={() => go(it.value)}>{it.label}</button>
      ))}
      {more.length > 0 && (
        <span className="ash-nav__more">
          <div className={cx('ash-menu', pop.isOpen && 'is-open')} ref={pop.ref}>
            <button ref={pop.triggerRef} type="button" className={cx('ash-nav__item', moreActive && 'is-active')} aria-haspopup="menu" aria-expanded={pop.isOpen} onClick={() => pop.setOpen(!pop.isOpen)}>More<Svg name="chevron-down" /></button>
            {pop.isOpen && <MenuPanel items={more.map((m) => ({ ...m, selected: m.value === v }))} label="More" onSelect={(val) => { pop.setOpen(false); go(val); }} />}
          </div>
        </span>
      )}
    </nav>
  );
}

/* ---------------- PageHeader ---------------- */
export interface HeaderField { label: string; value: string; mono?: boolean; copy?: boolean }
export interface PageHeaderProps {
  heading: string; status?: { label: string; tone?: string } | null; subtitle?: string; back?: string;
  fields?: HeaderField[]; actions?: React.ReactNode; onBack?: () => void;
}
export function PageHeader({ heading, status, subtitle, back, fields = [], actions, onBack }: PageHeaderProps) {
  return (
    <header className="ash-page-header">
      <div className="ash-page-header__lead">
        {back && <button type="button" className="ash-icon-btn" aria-label={back} title={back} onClick={onBack}><Svg name="chevron-left" /></button>}
        <div className="ash-page-header__title">
          <h1>{heading}{status?.label && chipEl(status.label, status.tone || 'neutral')}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {fields.length > 0 && (
        <dl className="ash-kv ash-kv--inline ash-page-header__fields">
          {fields.map((f) => <div key={f.label} className="ash-kv__item"><dt>{f.label}</dt><dd>{f.copy ? <CopyButton value={f.value} label={`Copy ${f.label.toLowerCase()}`} /> : <span className={f.mono ? 'ash-mono' : undefined}>{f.value}</span>}</dd></div>)}
        </dl>
      )}
      <div className="ash-page-header__actions">{actions}</div>
    </header>
  );
}

/* ---------------- PanelTools ---------------- */
export interface PanelToolsProps {
  cardsCollapsed?: boolean; leftOpen?: boolean; rightOpen?: boolean;
  onToggle?: (detail: { control: 'cards' | 'panels' | 'left' | 'right' }) => void;
}
export function PanelTools({ cardsCollapsed = false, leftOpen = true, rightOpen = true, onToggle }: PanelToolsProps) {
  const panels = leftOpen || rightOpen;
  const b = (control: 'cards' | 'panels' | 'left' | 'right', icon: IconName, label: string, pressed?: boolean) => (
    <button type="button" className="ash-icon-btn ash-icon-btn--ghost" aria-label={label} title={label} aria-pressed={pressed || undefined} onClick={() => onToggle?.({ control })}><Svg name={icon} /></button>
  );
  return (
    <div className="ash-panel-tools" role="toolbar" aria-label="Layout">
      {b('cards', cardsCollapsed ? 'expand-all' : 'collapse-all', cardsCollapsed ? 'Expand all cards' : 'Collapse all cards')}
      {b('panels', panels ? 'collapse-panels' : 'expand-panels', panels ? 'Collapse both panels' : 'Expand both panels')}
      <span className="ash-panel-tools__sep" />
      {b('left', 'panel-left', leftOpen ? 'Collapse left panel' : 'Expand left panel', !leftOpen)}
      {b('right', 'panel-right', rightOpen ? 'Collapse right panel' : 'Expand right panel', !rightOpen)}
    </div>
  );
}

/* ---------------- SideCard ---------------- */
export interface SideCardProps {
  heading: string; icon?: IconName; count?: React.ReactNode; chip?: { label: string; tone?: string } | null;
  collapsed?: boolean; defaultCollapsed?: boolean; summary?: string; draggable?: boolean; children?: React.ReactNode;
  onToggle?: (detail: { collapsed: boolean }) => void;
  /** Props for the drag grip, such as handlers from your drag-and-drop library. */
  gripProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}
export function SideCard({ heading, icon, count, chip, collapsed, defaultCollapsed = false, summary, draggable = true, children, onToggle, gripProps }: SideCardProps) {
  const [c, setC] = useControllable(collapsed, defaultCollapsed);
  return (
    <section className={cx('ash-side-card', c && 'is-collapsed')} aria-label={heading}>
      <div className="ash-side-card__head">
        {icon && <span className="ash-side-card__icon" aria-hidden="true"><Svg name={icon} /></span>}
        <h2 className="ash-label">{heading}</h2>
        {count != null && count !== '' && countEl(count)}
        {chip?.label && chipEl(chip.label, chip.tone || 'neutral')}
        <span className="ash-side-card__tools">
          {draggable && <button type="button" className="ash-grip" aria-label={`Drag to move ${heading}`} {...gripProps}><Svg name="grip" /></button>}
          <button type="button" className="ash-side-card__fold" aria-expanded={!c} aria-label={`${c ? 'Expand' : 'Collapse'} ${heading}`}
            onClick={() => { setC(!c); onToggle?.({ collapsed: !c }); }}><Svg name={c ? 'unfold' : 'fold'} /></button>
        </span>
      </div>
      {c && summary && <div className="ash-side-card__summary">{summary}</div>}
      <div className="ash-side-card__body">{children}</div>
    </section>
  );
}

/* ---------------- SectionCard ---------------- */
export interface SectionCardProps {
  heading: string; count?: React.ReactNode; countTone?: 'neutral' | 'bad' | 'done' | 'wait'; meta?: string;
  collapsible?: boolean; collapsed?: boolean; defaultCollapsed?: boolean; aside?: React.ReactNode; children?: React.ReactNode;
  onToggle?: (detail: { collapsed: boolean }) => void;
}
export function SectionCard({ heading, count, countTone = 'neutral', meta, collapsible, collapsed, defaultCollapsed = false, aside, children, onToggle }: SectionCardProps) {
  const [c, setC] = useControllable(collapsed, defaultCollapsed);
  const label = <><h3 className="ash-label">{heading}</h3>{count != null && count !== '' && countEl(count, countTone)}{meta && <span className="ash-section__meta">{meta}</span>}</>;
  return (
    <section className={cx('ash-section', c && 'is-collapsed')}>
      <div className="ash-section__head">
        {collapsible ? (
          <button type="button" className="ash-section__toggle" aria-expanded={!c} onClick={() => { setC(!c); onToggle?.({ collapsed: !c }); }}>{label}<span className="ash-section__chev" aria-hidden="true" /></button>
        ) : <>{label}<span className="ash-section__aside">{aside}</span></>}
      </div>
      <div className="ash-section__body">{children}</div>
    </section>
  );
}

/* ---------------- StageTabs ---------------- */
export interface StageTabsProps { stages: StageSummary[]; value?: string; onChange?: (detail: { value: string }) => void }
export function StageTabs({ stages, value, onChange }: StageTabsProps) {
  const [v, setV] = useControllable(value, stages[0]?.id ?? '');
  const ref = React.useRef<HTMLDivElement>(null);
  const pick = (id: string) => { setV(id); onChange?.({ value: id }); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ids = stages.map((s) => s.id);
    const next = ids[(ids.indexOf(v as never) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    pick(next);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus());
  };
  return (
    <div className="ash-stage-tabs" role="tablist" aria-label="Stages" ref={ref} onKeyDown={onKeyDown}>
      {stages.map((s) => {
        const sel = s.id === v;
        const line = stageTabLine(s);
        return (
          <button key={s.id} type="button" role="tab" className={cx('ash-stage-tab', sel && 'is-active')} aria-selected={sel} tabIndex={sel ? 0 : -1} onClick={() => pick(s.id)}>
            <b>{s.name}{s.time && timeEl(s.time, s.since)}</b>
            {line.kind === 'done' ? <small className="is-done">Complete</small> : line.kind === 'idle' ? <small>Not started</small> : (
              <small>{line.items.length ? line.items.map(([st, n]) => <span key={st} className={cx('ash-stage-tab__status', `ash-stage-tab__status--${st}`)}>{countEl(n, STATUS_META[st].countTone, true)}{STATUS_META[st].label}</span>) : 'In progress'}</small>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- AssigneePicker ---------------- */
export interface AssigneePickerProps { value?: string; people?: string[]; readonly?: boolean; showName?: boolean; onChange?: (detail: { value: string }) => void }
export function AssigneePicker({ value, people = [], readonly, showName, onChange }: AssigneePickerProps) {
  const [v, setV] = useControllable(value, '');
  const pop = usePopover();
  const variant = !v ? 'unassigned' : v === 'Ashvin' ? 'ashvin' : 'person';
  const face = <>{avatarEl(v, variant, 'md')}{showName && <span>{v || 'Unassigned'}</span>}</>;
  if (readonly) return <span className="ash-assignee__name">{face}</span>;
  const items: MenuItem[] = [{ heading: 'Assign to' }, ...people.map((p) => ({ label: p, value: p, selected: p === v }))];
  if (v) items.push({ separator: true }, { label: 'Unassign', value: '' });
  return (
    <div className={cx('ash-menu', 'ash-menu--end', pop.isOpen && 'is-open')} ref={pop.ref}>
      <button ref={pop.triggerRef} type="button" className={cx('ash-assignee', showName && 'ash-assignee__name')} aria-haspopup="menu" aria-expanded={pop.isOpen}
        aria-label={`Owner: ${v || 'Unassigned'}. Change owner`} onClick={() => pop.setOpen(!pop.isOpen)}>{face}</button>
      {pop.isOpen && <MenuPanel items={items} label="Assign to" onSelect={(val) => { pop.setOpen(false); pop.triggerRef.current?.focus(); setV(val); onChange?.({ value: val }); }} />}
    </div>
  );
}

/* ---------------- TaskCard ---------------- */
export interface Subtask { status?: Status; text: string; action?: string }
export interface TaskCardProps {
  status?: Status; heading: string; reason?: string; meta?: string; action?: string; menu?: MenuItem[];
  /** Owner name; '' shows unassigned; leave undefined to hide the owner. */
  assignee?: string; people?: string[]; subtasks?: Subtask[];
  onAction?: () => void; onSelect?: (detail: { value: string }) => void;
  onAssign?: (detail: { name: string }) => void; onSubaction?: (detail: { index: number }) => void;
}
export function TaskCard({ status = 'idle', heading, reason, meta, action, menu = [], assignee, people = [], subtasks = [], onAction, onSelect, onAssign, onSubaction }: TaskCardProps) {
  const variant = status === 'you' || status === 'rej' ? 'primary' : 'secondary';
  const hasActions = action || menu.length || assignee !== undefined;
  return (
    <article className={cx('ash-task', `ash-task--${status}`)}>
      {statusIconEl(status, 'md')}
      <div className="ash-task__main">
        <h4 className="ash-task__title">{heading}</h4>
        {reason && <p className="ash-task__why">{reason}</p>}
        {meta && <p className="ash-task__meta">{meta}</p>}
      </div>
      {hasActions ? (
        <div className="ash-task__actions">
          {action && menu.length ? <SplitButton label={action} variant={variant} items={menu} onAction={onAction} onSelect={onSelect} />
            : action ? <Button size="sm" variant={variant} onClick={onAction}>{action}</Button>
            : menu.length ? <Menu align="end" items={menu} onSelect={onSelect} /> : null}
          {assignee !== undefined && <AssigneePicker value={assignee} people={people} onChange={({ value }) => onAssign?.({ name: value })} />}
        </div>
      ) : null}
      {subtasks.length > 0 && (
        <ul className="ash-task__subs" aria-label={`Sub-tasks of ${heading}`}>
          {subtasks.map((s, i) => (
            <li key={i} className="ash-subtask">
              {statusIconEl(s.status ?? 'idle', 'sm')}
              <span className="ash-subtask__text">{s.text}</span>
              {s.action && <button type="button" className="ash-btn ash-btn--secondary ash-btn--sm" onClick={() => onSubaction?.({ index: i })}>{s.action}</button>}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/* ---------------- Toolbar ---------------- */
export interface ToolbarProps { search?: React.ReactNode; end?: React.ReactNode; children?: React.ReactNode }
export function Toolbar({ search, end, children }: ToolbarProps) {
  return (
    <div className="ash-toolbar" role="toolbar">
      <div className="ash-toolbar__search">{search}</div>
      {children}
      <div className="ash-toolbar__end">{end}</div>
    </div>
  );
}

/* ---------------- FilterPanel ---------------- */
export interface FilterPanelProps {
  categories: FilterCategory[]; value?: FilterValue; defaultValue?: FilterValue; open?: boolean; align?: 'start' | 'end';
  onChange?: (detail: { value: FilterValue }) => void; onOpenChange?: (detail: { open: boolean }) => void;
}
export function FilterPanel({ categories, value, defaultValue = {}, open, align = 'end', onChange, onOpenChange }: FilterPanelProps) {
  const [v, setV] = useControllable<FilterValue>(value, defaultValue);
  const pop = usePopover(open, onOpenChange);
  const [catKey, setCatKey] = React.useState<string | null>(null);
  const [q, setQ] = React.useState('');
  const cur = categories.find((c) => c.key === catKey) ?? categories[0];
  const n = activeFilterCount(categories, v);
  const set = (next: FilterValue) => { setV(next); onChange?.({ value: next }); };
  const picked = cur ? (Array.isArray(v[cur.key]) ? (v[cur.key] as string[]) : v[cur.key] ? [v[cur.key] as string] : []) : [];
  const opts = cur ? cur.options.filter((o) => !q.trim() || o.label.toLowerCase().includes(q.trim().toLowerCase())) : [];
  return (
    <div className={cx('ash-filters', align === 'start' && 'ash-filters--start')} ref={pop.ref}>
      <button ref={pop.triggerRef} type="button" className={cx('ash-ctl', n && 'is-active')} aria-haspopup="dialog" aria-expanded={pop.isOpen} onClick={() => pop.setOpen(!pop.isOpen)}>
        <Svg name="sliders" /><span>Filters</span>{n > 0 && countEl(n, 'run', true)}
      </button>
      {pop.isOpen && cur && (
        <div className="ash-filters__panel" role="dialog" aria-label="Filters">
          <div className="ash-filters__nav">
            {categories.map((c) => {
              const sum = filterSummary(c, v[c.key]);
              return <button key={c.key} type="button" className={cx('ash-filters__cat', c === cur && 'is-active')} onClick={() => { setCatKey(c.key); setQ(''); }}><span>{c.label}</span>{sum && <small>{sum}</small>}</button>;
            })}
          </div>
          <div className="ash-filters__body">
            <div className="ash-filters__head">
              <span>{cur.label}</span><small>{cur.multi ? 'Pick any' : 'Pick one'}</small>
              {picked.length > 0 && <button type="button" className="ash-btn ash-btn--link" onClick={() => { const next = { ...v }; delete next[cur.key]; set(next); }}>Clear</button>}
            </div>
            {cur.searchable && <label className="ash-search"><Svg name="search" /><input type="search" value={q} placeholder={`Search ${cur.label.toLowerCase()}`} aria-label={`Search ${cur.label.toLowerCase()}`} onChange={(e) => setQ(e.target.value)} /></label>}
            <div className="ash-filters__options">
              {opts.length ? opts.map((o) => (
                <button key={o.value} type="button" className="ash-filters__opt" aria-pressed={picked.includes(o.value)} onClick={() => set({ ...v, [cur.key]: toggleFilter(cur, v[cur.key], o.value) })}>
                  <span className="ash-filters__tick" aria-hidden="true" /><span>{o.label}</span>{o.count != null && <b>{o.count}</b>}
                </button>
              )) : <div className="ash-empty">No matches</div>}
            </div>
          </div>
          <div className="ash-filters__foot">
            {n ? <button type="button" className="ash-btn ash-btn--link" onClick={() => set({})}>Clear all</button> : <span />}
            <button type="button" className="ash-btn ash-btn--sm" onClick={() => pop.setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- FilterChips ---------------- */
export interface FilterChip { key: string; label: string; value: string }
export function FilterChips({ chips, onRemove, onClear }: { chips: FilterChip[]; onRemove?: (detail: { key: string }) => void; onClear?: () => void }) {
  if (!chips.length) return null;
  return (
    <div className="ash-chips">
      {chips.map((c) => (
        <span key={c.key} className="ash-fchip">{c.label}: {c.value}<button type="button" aria-label={`Remove ${c.label} filter`} onClick={() => onRemove?.({ key: c.key })}><Svg name="x" /></button></span>
      ))}
      <button type="button" className="ash-btn ash-btn--link" onClick={onClear}>Clear all</button>
    </div>
  );
}

/* ---------------- BulkBar ---------------- */
export function BulkBar({ count, noun = 'selected', children, onClear }: { count: number; noun?: string; children?: React.ReactNode; onClear?: () => void }) {
  return (
    <div className="ash-bulk" role="toolbar" aria-label="Bulk actions">
      <span className="ash-bulk__count" aria-live="polite">{count} {noun}</span>
      {children}
      <div className="ash-bulk__end"><button type="button" className="ash-btn ash-btn--link" onClick={onClear}>Clear selection</button></div>
    </div>
  );
}

/* ---------------- CollapsedRail ---------------- */
export function CollapsedRail({ items, onExpand }: { items: { icon: IconName; label: string }[]; onExpand?: (detail: { index: number }) => void }) {
  return (
    <div className="ash-rail">
      {items.map((it, i) => <button key={i} type="button" className="ash-icon-btn ash-icon-btn--ghost" aria-label={`Show ${it.label}`} title={it.label} onClick={() => onExpand?.({ index: i })}><Svg name={it.icon} /></button>)}
    </div>
  );
}
