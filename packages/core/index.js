/* Ashvin UI Toolkit shared logic: the small pieces of behavior every framework package needs,
   so the four packages agree on labels, order and derived values. No DOM, no framework. */

/** Task and stage statuses, worst first. */
export const STATUSES = ['rej', 'you', 'wait', 'run', 'done', 'idle'];

export const STATUS_META = {
  rej: { label: 'Failed', short: 'Failed', icon: 'status-rej', tone: 'failed', countTone: 'rej' },
  you: { label: 'Needs attention', short: 'Needs attention', icon: 'status-you', tone: 'you', countTone: 'you' },
  wait: { label: 'Waiting', short: 'Waiting', icon: 'status-wait', tone: 'wait', countTone: 'wait' },
  run: { label: 'In progress', short: 'In progress', icon: 'status-run', tone: 'run', countTone: 'run' },
  done: { label: 'Complete', short: 'Complete', icon: 'status-done', tone: 'done', countTone: 'done' },
  idle: { label: 'Not started', short: 'Not started', icon: 'status-idle', tone: 'neutral', countTone: 'neutral' }
};

export const STAGE_META = {
  qual: { name: 'Qualification', icon: 'stage-qual' },
  dc: { name: 'Delivery clearance', icon: 'stage-dc' },
  bc: { name: 'Billing clearance', icon: 'stage-bc' },
  done: { name: 'Complete', icon: 'stage-done' }
};

export const DOC_STATE_ICON = { done: 'check-circle', missing: 'x-bold', '': '' };

export const FEED_ICON = {
  new: 'act-new', doc: 'act-doc', check: 'act-check', person: 'act-person',
  status: 'act-status', edit: 'act-edit', sent: 'act-sent', event: '', note: ''
};

export const VERIFY_ICON = { verified: 'check-circle', unverified: 'x-bold', checking: 'spinner' };

/** "M. Ruiz" -> "MR", "Delivery team" -> "DT", "Ashvin" -> "A". */
export function initials(name) {
  if (!name) return '';
  const parts = String(name).replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Non-zero counts as [status, n] pairs, worst first. */
export function orderedCounts(counts) {
  if (!counts) return [];
  return STATUSES.filter((s) => counts[s] > 0).map((s) => [s, counts[s]]);
}

/** Chit summary for a stage in the Status column: done shows a check, open shows counts. */
export function chitState(stage) {
  if (stage.state === 'done') return 'done';
  if (stage.state === 'idle') return 'idle';
  return stage.state === 'current' ? 'current' : 'open';
}

/** Stages shown as chits: everything that has started. Idle stages only appear in the popover. */
export function visibleChits(stages) {
  return (stages || []).filter((s) => s.state !== 'idle');
}

/** Status line for a stage tab: done reads Complete, idle reads Not started, otherwise counts worst first. */
export function stageTabLine(stage) {
  if (stage.state === 'done') return { kind: 'done', items: [] };
  if (stage.state === 'idle') return { kind: 'idle', items: [] };
  return { kind: 'open', items: orderedCounts(stage.counts) };
}

/** Width percentages for a stacked bar. */
export function segmentWidths(segments, max) {
  const total = max || segments.reduce((a, s) => a + (Number(s.value) || 0), 0) || 1;
  return segments.map((s) => ({ ...s, pct: Math.max(0, Math.min(100, ((Number(s.value) || 0) / total) * 100)) }));
}

/** Selection helpers for tables. */
export function selectionState(rows, selected, rowKey = 'id') {
  const keys = rows.map((r) => r[rowKey]);
  const n = keys.filter((k) => selected.includes(k)).length;
  return { all: n > 0 && n === keys.length, some: n > 0 && n < keys.length, count: n };
}
export function toggleKey(selected, key) {
  return selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key];
}
export function toggleAll(rows, selected, rowKey = 'id') {
  const { all } = selectionState(rows, selected, rowKey);
  return all ? [] : rows.map((r) => r[rowKey]);
}
export function nextSort(currentKey, currentDir, key) {
  if (currentKey !== key) return { key, dir: 'asc' };
  return { key, dir: currentDir === 'asc' ? 'desc' : 'asc' };
}

/** Filter panel helpers. */
export function filterSummary(category, value) {
  const v = value == null ? (category.multi ? [] : '') : value;
  const picked = Array.isArray(v) ? v : v ? [v] : [];
  if (!picked.length) return '';
  const labels = picked.map((p) => (category.options.find((o) => o.value === p) || { label: p }).label);
  return labels.length > 2 ? `${labels[0]} +${labels.length - 1}` : labels.join(', ');
}
export function toggleFilter(category, value, optionValue) {
  if (category.multi) {
    const cur = Array.isArray(value) ? value : value ? [value] : [];
    return cur.includes(optionValue) ? cur.filter((x) => x !== optionValue) : [...cur, optionValue];
  }
  return value === optionValue ? '' : optionValue;
}
export function filterChips(categories, value) {
  return categories
    .map((c) => ({ key: c.key, label: c.label, value: filterSummary(c, value && value[c.key]) }))
    .filter((c) => c.value);
}
export function activeFilterCount(categories, value) {
  return filterChips(categories, value).length;
}

/** Plain-text escaping for string renderers (the web components). */
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Join class names, skipping falsy ones. */
export function cx(...parts) {
  return parts.flat().filter(Boolean).join(' ');
}
