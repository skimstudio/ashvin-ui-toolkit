import * as React from 'react';
import {
  STATUS_META, STAGE_META, DOC_STATE_ICON, FEED_ICON, initials, orderedCounts, visibleChits, segmentWidths,
  selectionState, toggleKey, toggleAll, nextSort, type StageSummary, type StageId, type Status
} from '@ashvin-ui/core';
import { cx, Svg, statusIconEl, stageIconEl, avatarEl, countEl, chipEl, timeEl, type IconName } from './internal.js';

/* ---------------- DataTable ---------------- */
export interface Column<Row> {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'start' | 'end';
  sticky?: boolean;
  mono?: boolean;
  /** Custom cell content for this column. */
  render?: (row: Row) => React.ReactNode;
}
export interface DataTableProps<Row extends Record<string, unknown>> {
  columns: Column<Row>[];
  rows: Row[];
  rowKey?: string;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  selectable?: boolean;
  selected?: unknown[];
  clickableRows?: boolean;
  emptyText?: string;
  label?: string;
  /** Custom content for any cell; column.render wins over this. */
  renderCell?: (row: Row, column: Column<Row>) => React.ReactNode;
  onSort?: (detail: { key: string; dir: 'asc' | 'desc' }) => void;
  onSelectionChange?: (detail: { selected: unknown[] }) => void;
  onRowClick?: (detail: { row: Row }) => void;
}
export function DataTable<Row extends Record<string, unknown>>({
  columns, rows, rowKey = 'id', sortKey, sortDir = 'asc', selectable, selected = [], clickableRows, emptyText = 'No rows match.', label,
  renderCell, onSort, onSelectionChange, onRowClick
}: DataTableProps<Row>) {
  const st = selectionState(rows, selected, rowKey);
  const allRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (allRef.current) allRef.current.indeterminate = st.some; }, [st.some]);
  return (
    <div className="ash-table-wrap">
      <table className="ash-table" aria-label={label}>
        <thead>
          <tr>
            {selectable && <th className="ash-table__sel"><input ref={allRef} type="checkbox" className="ash-check__box" aria-label="Select all rows" checked={st.all} onChange={() => onSelectionChange?.({ selected: toggleAll(rows, selected, rowKey) })} /></th>}
            {columns.map((c) => {
              const active = sortKey === c.key;
              return (
                <th key={c.key} scope="col" style={c.width ? { width: c.width } : undefined}
                  className={cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky') || undefined}
                  aria-sort={c.sortable ? (active ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none') : undefined}>
                  {c.sortable ? (
                    <button type="button" className={cx('ash-table__sort', active && `is-${sortDir}`)} onClick={() => onSort?.(nextSort(sortKey, sortDir, c.key))}>{c.label}</button>
                  ) : c.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr className="ash-table__empty"><td colSpan={columns.length + (selectable ? 1 : 0)}>{emptyText}</td></tr>
          ) : rows.map((r) => {
            const k = r[rowKey];
            const isSel = selected.includes(k);
            return (
              <tr key={String(k)} className={cx(isSel && 'is-selected', clickableRows && 'is-clickable') || undefined}
                onClick={clickableRows ? (e) => { if (!(e.target as HTMLElement).closest('button, a, input, label')) onRowClick?.({ row: r }); } : undefined}>
                {selectable && <td className="ash-table__sel"><input type="checkbox" className="ash-check__box" aria-label={`Select row ${String(k)}`} checked={isSel} onChange={() => onSelectionChange?.({ selected: toggleKey(selected, k) })} /></td>}
                {columns.map((c) => (
                  <td key={c.key} className={cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky', c.mono && 'ash-mono') || undefined}>
                    {c.render ? c.render(r) : renderCell ? renderCell(r, c) : String(r[c.key] ?? '')}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- KeyValueList ---------------- */
export interface KeyValueItem { label: string; value: React.ReactNode; mono?: boolean }
export interface KeyValueListProps { items: KeyValueItem[]; variant?: 'grid' | 'inline'; columns?: number }
export function KeyValueList({ items, variant = 'grid', columns = 2 }: KeyValueListProps) {
  return (
    <dl className={cx('ash-kv', variant === 'inline' && 'ash-kv--inline')} style={{ ['--ash-kv-cols' as string]: columns }}>
      {items.map((it, i) => <div key={i} className="ash-kv__item"><dt>{it.label}</dt><dd className={it.mono ? 'ash-mono' : undefined}>{it.value}</dd></div>)}
    </dl>
  );
}

/* ---------------- StageCell ---------------- */
export interface StageCellProps { stage: StageId; name?: string; time?: string; since?: string; movedAhead?: boolean; movedReason?: string }
export function StageCell({ stage, name, time, since, movedAhead, movedReason }: StageCellProps) {
  return (
    <div className="ash-stage-cell">
      <span className="ash-stage-cell__name">{stageIconEl(stage)}<span>{name || STAGE_META[stage]?.name}</span></span>
      {(time || movedAhead) && (
        <span className="ash-stage-cell__sub">
          {time && timeEl(time, since)}
          {movedAhead && <span className="ash-stage-cell__moved" tabIndex={0} title={movedReason || 'Moved ahead before the previous stage closed'}>Moved ahead</span>}
        </span>
      )}
    </div>
  );
}

/* ---------------- StageChits ---------------- */
const worst = (s: StageSummary): Status => s.state === 'done' ? 'done' : s.state === 'idle' ? 'idle' : (orderedCounts(s.counts)[0]?.[0] ?? 'run');
const lineFor = (s: StageSummary) => s.state === 'done' ? 'Complete' : s.state === 'idle' ? 'Not started'
  : orderedCounts(s.counts).map(([st, n]) => `${n} ${STATUS_META[st].label.toLowerCase()}`).join(' · ') || 'In progress';
export interface StageChitsProps { stages: StageSummary[] }
export function StageChits({ stages }: StageChitsProps) {
  const summary = stages.map((s) => `${s.name}: ${lineFor(s).toLowerCase()}`).join('; ');
  return (
    <div className="ash-chits" tabIndex={0} aria-label={summary}>
      {visibleChits(stages).map((s) => {
        const counts = orderedCounts(s.counts);
        return (
          <span key={s.id} className={cx('ash-chit', s.state === 'done' && 'is-done', s.state === 'current' && 'is-current', counts.length && s.state !== 'done' && 'has-counts')}>
            <Svg name={STAGE_META[s.id]?.icon ?? 'stages'} />
            {s.state === 'done' ? <Svg name="check-sm" className="ash-chit__check" /> : counts.map(([st, n]) => <React.Fragment key={st}>{countEl(n, STATUS_META[st].countTone, true)}</React.Fragment>)}
          </span>
        );
      })}
      <div className="ash-chits__pop" role="tooltip">
        <div className="ash-label">Stages</div>
        {stages.map((s) => (
          <div key={s.id} className="ash-chits__row">
            {statusIconEl(worst(s), 'sm')}
            <div>
              <div className="ash-chits__name">{s.name}{s.state === 'current' && <small className="ash-chits__cur">Current</small>}{s.time && timeEl(s.time, s.since)}</div>
              <div className="ash-chits__line">{lineFor(s)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- TimeInStage ---------------- */
export function TimeInStage({ value, since }: { value: string; since?: string }) { return timeEl(value, since); }

/* ---------------- ActivityFeed ---------------- */
export interface FeedItem {
  kind?: 'new' | 'doc' | 'check' | 'person' | 'status' | 'edit' | 'sent' | 'event' | 'note';
  date?: string; stage?: string; actor?: string; text?: string; sub?: string;
  chips?: string[]; statusChip?: string; author?: string; comment?: string;
}
export function ActivityFeed({ items }: { items: FeedItem[] }) {
  return (
    <ol className="ash-feed">
      {items.map((it, i) => {
        const kind = it.kind ?? 'event';
        return (
          <li key={i} className={cx('ash-feed__item', `ash-feed__item--${kind}`)}>
            <span className="ash-feed__icon" aria-hidden="true">{kind === 'note' ? initials(it.author) : FEED_ICON[kind] ? <Svg name={FEED_ICON[kind]} /> : null}</span>
            <div>
              <div className="ash-feed__meta">{it.date}{it.stage && <> · <span className="ash-feed__stage">{it.stage}</span></>}</div>
              {kind !== 'note' && <p className="ash-feed__text">{it.actor && <><b>{it.actor}</b> </>}{it.text}{it.statusChip && <> {chipEl(it.statusChip, 'wait')}</>}</p>}
              {it.sub && <p className="ash-feed__sub">{it.sub}</p>}
              {it.chips?.length ? <div className="ash-feed__chips">{it.chips.map((c) => <React.Fragment key={c}>{chipEl(c, 'done', 'check-sm')}</React.Fragment>)}</div> : null}
              {it.comment && <div className="ash-feed__comment"><b>{it.author}</b>{it.comment}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- DocumentList ---------------- */
export interface DocumentItem { icon?: IconName; title: string; meta?: string; state?: 'done' | 'missing' | '' }
const DOC_WORDS: Record<string, string> = { done: 'Received', missing: 'Missing' };
export function DocumentList({ items, onOpen }: { items: DocumentItem[]; onOpen?: (detail: { index: number }) => void }) {
  return (
    <ul className="ash-docs">
      {items.map((d, i) => (
        <li key={i}>
          <button type="button" className="ash-doc" onClick={() => onOpen?.({ index: i })}>
            <span className="ash-doc__icon" aria-hidden="true"><Svg name={d.icon || 'document'} /></span>
            <span className="ash-doc__text"><b>{d.title}</b><small>{d.meta}</small></span>
            {d.state && <span className={cx('ash-doc__state', `ash-doc__state--${d.state}`)} title={DOC_WORDS[d.state]}><Svg name={DOC_STATE_ICON[d.state]} /><span className="ash-sr">{DOC_WORDS[d.state]}</span></span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- WorkloadRow ---------------- */
export interface WorkloadRowProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  name: string; attention?: number; waiting?: number; max?: number; selected?: boolean; unassigned?: boolean;
}
export function WorkloadRow({ name, attention = 0, waiting = 0, max, selected, unassigned, className, ...rest }: WorkloadRowProps) {
  const caption = [attention ? `${attention} need${attention === 1 ? 's' : ''} attention` : '', waiting ? `${waiting} waiting` : ''].filter(Boolean).join(' · ') || 'Nothing open';
  const segs = segmentWidths([{ value: attention, tone: 'you' }, { value: waiting, tone: 'wait' }], max || attention + waiting);
  return (
    <button type="button" className={cx('ash-workload', className)} aria-pressed={!!selected} {...rest}>
      <span className="ash-workload__head">{avatarEl(name, unassigned ? 'unassigned' : 'person', 'sm')}<span>{name}</span><b>{attention + waiting}</b></span>
      <span className="ash-progress" aria-hidden="true">{segs.map((s) => <span key={s.tone} className={cx('ash-progress__seg', `ash-progress__seg--${s.tone}`)} style={{ width: `${s.pct.toFixed(2)}%` }} />)}</span>
      <span className="ash-workload__caption">{caption}</span>
    </button>
  );
}
