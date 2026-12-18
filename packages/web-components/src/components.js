/* Ashvin UI Toolkit web components. Every tag is ash-<name>; events are ash-<event> CustomEvents
   that bubble and cross shadow roots, with the payload in event.detail. */
import {
  STATUS_META, STAGE_META, DOC_STATE_ICON, FEED_ICON, VERIFY_ICON,
  initials, orderedCounts, visibleChits, stageTabLine, segmentWidths,
  selectionState, toggleKey, toggleAll, nextSort,
  filterSummary, toggleFilter, activeFilterCount
} from '@ashvin-ui/core';
import {
  AshElement, esc, icon, chip, count, statusIcon, stageIcon, avatar, timeInStage,
  menuWrap, attrJson
} from './base.js';

const BLOCK = ':host{display:block}';
const S = 'string', B = 'boolean', N = 'number', J = 'json';

/* =============================== Actions =============================== */

export class AshButton extends AshElement {
  static props = { variant: [S, 'primary'], size: [S, 'md'], icon: [S, ''], disabled: [B, false], type: [S, 'button'] };
  static delegatesFocus = true;
  static hostCss = ':host{display:inline-flex}';
  template() {
    const cls = ['ash-btn'];
    if (this.variant !== 'primary') cls.push('ash-btn--' + this.variant);
    if (this.size !== 'md') cls.push('ash-btn--' + this.size);
    return `<button class="${cls.join(' ')}" type="button" data-act="press"${this.disabled ? ' disabled' : ''}>${this.icon ? icon(this.icon, 'ash-btn__icon') : ''}<slot></slot></button>`;
  }
  onAct() {
    // Shadow-root buttons can't submit a form, so submit or reset the surrounding one for them.
    const form = this.closest('form');
    if (!form || this.disabled) return;
    if (this.type === 'submit') form.requestSubmit();
    if (this.type === 'reset') form.reset();
  }
}

export class AshIconButton extends AshElement {
  static props = { icon: [S, 'pencil'], label: [S, ''], variant: [S, 'outline'], size: [S, 'md'], pressed: [B, false] };
  static delegatesFocus = true;
  static hostCss = ':host{display:inline-flex}';
  template() {
    const cls = ['ash-icon-btn'];
    if (this.variant === 'ghost') cls.push('ash-icon-btn--ghost');
    if (this.size === 'sm') cls.push('ash-icon-btn--sm');
    const pressed = this.hasAttribute('pressed') || this.pressed ? ' aria-pressed="true"' : '';
    return `<button type="button" class="${cls.join(' ')}" aria-label="${esc(this.label)}" title="${esc(this.label)}"${pressed}>${icon(this.icon)}</button>`;
  }
}

export class AshSplitButton extends AshElement {
  static props = { label: [S, ''], variant: [S, 'primary'], size: [S, 'sm'], items: [J, []], menuLabel: [S, 'More actions'] };
  static hostCss = ':host{display:inline-flex}';
  template() {
    const btn = ['ash-btn'];
    if (this.variant === 'secondary') btn.push('ash-btn--secondary');
    if (this.size !== 'md') btn.push('ash-btn--' + this.size);
    const b = btn.join(' ');
    const open = this.isOpen('m');
    const toggle = `<button type="button" class="${b} ash-split__toggle" data-menu-toggle="m" aria-haspopup="menu" aria-expanded="${open}" aria-label="${esc(this.menuLabel)}">${icon('chevron-down-sm')}</button>`;
    return `<div class="ash-split${this.variant === 'secondary' ? ' ash-split--secondary' : ''}"><button type="button" class="${b}" data-act="main">${esc(this.label)}</button>${menuWrap('m', open, 'end', toggle, this.items, this.menuLabel)}</div>`;
  }
  onAct(a) { if (a === 'main') this.emit('action'); }
  onMenuSelect(_id, value) { this.emit('select', { value }); }
}

export class AshMenu extends AshElement {
  static props = { items: [J, []], label: [S, ''], triggerIcon: [S, 'dots'], align: [S, 'start'], open: [B, false] };
  static hostCss = ':host{display:inline-flex}';
  template() {
    const open = this.isOpen('m');
    const builtIn = this.label
      ? `<button type="button" class="ash-btn ash-btn--secondary" aria-haspopup="menu" aria-expanded="${open}">${esc(this.label)}${icon('chevron-down-sm', 'ash-btn__icon')}</button>`
      : `<button type="button" class="ash-icon-btn ash-icon-btn--ghost ash-icon-btn--sm" aria-haspopup="menu" aria-expanded="${open}" aria-label="More actions">${icon(this.triggerIcon)}</button>`;
    const trigger = `<span class="ash-menu__trigger" data-menu-toggle="m"><slot name="trigger">${builtIn}</slot></span>`;
    return menuWrap('m', open, this.align, trigger, this.items, this.label || 'Actions');
  }
  afterRender() {
    if (this.open && !this.isOpen('m') && !this._syncing) { this._syncing = true; this.openMenu('m'); this._syncing = false; }
  }
  propChanged(name) {
    if (name === 'open') {
      if (this.open && !this.isOpen('m')) this.openMenu('m');
      else if (!this.open && this.isOpen('m')) this.closeMenu();
      return;
    }
    this.requestRender();
  }
  menuChanged(_id, open) {
    if (this._p.open !== open) { this._p.open = open; this._reflecting = true; this.toggleAttribute('open', open); this._reflecting = false; }
    this.emit('open-change', { open });
  }
  onMenuSelect(_id, value) { this.emit('select', { value }); }
}

export class AshCopyButton extends AshElement {
  static props = { value: [S, ''], label: [S, 'Copy'] };
  template() {
    return `<button type="button" class="ash-copy${this._copied ? ' is-copied' : ''}" data-act="copy" aria-label="${esc(this.label)}: ${esc(this.value)}" title="${this._copied ? 'Copied' : esc(this.label)}"><span class="ash-mono">${esc(this.value)}</span>${icon(this._copied ? 'check' : 'copy')}</button>`;
  }
  async onAct() {
    try { await navigator.clipboard.writeText(this.value); } catch { /* clipboard may be blocked; still confirm the intent */ }
    this._copied = true;
    this.render();
    this.emit('copy', { value: this.value });
    clearTimeout(this._t);
    this._t = setTimeout(() => { this._copied = false; this.render(); }, 1500);
  }
}

export class AshDragHandle extends AshElement {
  static props = { label: [S, 'Drag to move this card'] };
  template() {
    return `<button type="button" class="ash-grip" aria-label="${esc(this.label)}" title="${esc(this.label)}. Alt and the arrow keys move it.">${icon('grip')}</button>`;
  }
  onKey(e) {
    const dir = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
    if (dir && e.altKey) { e.preventDefault(); this.emit('move', { direction: dir }); }
  }
}

/* =============================== Forms =============================== */

/** Shared in-place value handling so typing never loses focus to a re-render. */
class ValueElement extends AshElement {
  static delegatesFocus = true;
  get control() { return this.shadowRoot.querySelector('input, textarea, select'); }
  propChanged(name) {
    const c = this.control;
    if (name === 'value' && c && c.value !== String(this.value ?? '')) { c.value = this.value ?? ''; return; }
    if (name === 'value' && c) return;
    this.requestRender();
  }
  onInput(e) {
    if (e.target !== this.control) return;
    e.stopPropagation();
    this._p.value = e.target.value;
    this.emit('input', { value: this._p.value });
  }
  onChange(e) {
    if (e.target !== this.control) return;
    this._p.value = e.target.value;
    this.emit('change', { value: this._p.value });
  }
  focus() { const c = this.control; if (c) c.focus(); }
}

export class AshSearchField extends ValueElement {
  static props = { value: [S, ''], placeholder: [S, 'Search'], label: [S, 'Search'], grow: [B, false] };
  static hostCss = ':host{display:inline-flex}:host([grow]){display:flex;flex:1 1 160px;min-width:0}';
  template() {
    return `<label class="ash-search${this.grow ? ' ash-search--grow' : ''}">${icon('search')}<input type="search" value="${esc(this.value)}" placeholder="${esc(this.placeholder)}" aria-label="${esc(this.label)}"></label>`;
  }
}

export class AshInput extends ValueElement {
  static props = { value: [S, ''], type: [S, 'text'], placeholder: [S, ''], mono: [B, false], invalid: [B, false], disabled: [B, false], label: [S, ''] };
  static hostCss = BLOCK;
  template() {
    const cls = ['ash-input'];
    if (this.mono) cls.push('ash-input--mono');
    if (this.invalid) cls.push('is-invalid');
    return `<input class="${cls.join(' ')}" type="${esc(this.type)}" value="${esc(this.value)}" placeholder="${esc(this.placeholder)}"${this.label ? ` aria-label="${esc(this.label)}"` : ''}${this.invalid ? ' aria-invalid="true"' : ''}${this.disabled ? ' disabled' : ''}>`;
  }
}

export class AshTextarea extends ValueElement {
  static props = { value: [S, ''], placeholder: [S, ''], rows: [N, 3], label: [S, ''] };
  static hostCss = BLOCK;
  template() {
    return `<textarea class="ash-input ash-textarea" rows="${Number(this.rows) || 3}" placeholder="${esc(this.placeholder)}"${this.label ? ` aria-label="${esc(this.label)}"` : ''}>${esc(this.value)}</textarea>`;
  }
}

export class AshSelect extends ValueElement {
  static props = { options: [J, []], value: [S, ''], label: [S, ''], disabled: [B, false] };
  static hostCss = BLOCK;
  template() {
    const opts = (this.options || []).map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(this.value) ? ' selected' : ''}>${esc(o.label)}</option>`).join('');
    return `<select class="ash-input ash-select"${this.label ? ` aria-label="${esc(this.label)}"` : ''}${this.disabled ? ' disabled' : ''}>${opts}</select>`;
  }
  propChanged(name) {
    if (name === 'value' && this.control) { this.control.value = this.value; return; }
    this.requestRender();
  }
}

export class AshDropdown extends AshElement {
  static props = { options: [J, []], value: [S, ''], icon: [S, ''], prefix: [S, ''], defaultValue: [S, ''], heading: [S, ''], label: [S, ''] };
  static hostCss = ':host{display:inline-flex}';
  template() {
    const opts = this.options || [];
    const cur = opts.find((o) => String(o.value) === String(this.value)) || opts[0] || { label: '' };
    const active = this.defaultValue !== '' && String(this.value) !== String(this.defaultValue);
    const open = this.isOpen('d');
    const trigger = `<button type="button" class="ash-ctl${active ? ' is-active' : ''}" data-menu-toggle="d" aria-haspopup="menu" aria-expanded="${open}"${this.label ? ` aria-label="${esc(this.label)}: ${esc(cur.label)}"` : ''}>${this.icon ? icon(this.icon) : ''}<span>${esc(this.prefix)}${esc(cur.label)}</span>${icon('chevron-down-sm', 'ash-ctl__chev')}</button>`;
    const items = [...(this.heading ? [{ heading: this.heading }] : []), ...opts.map((o) => ({ ...o, selected: String(o.value) === String(this.value) }))];
    return menuWrap('d', open, 'start', trigger, items, this.label || this.heading || 'Options');
  }
  onMenuSelect(_id, value) { this.value = value; this.emit('change', { value }); }
}

export class AshField extends AshElement {
  static props = { label: [S, ''], hint: [S, ''], error: [S, ''], optional: [B, false] };
  static hostCss = BLOCK;
  template() {
    const note = this.error ? `<span class="ash-field__error" role="alert">${esc(this.error)}</span>` : this.hint ? `<span class="ash-field__hint">${esc(this.hint)}</span>` : '';
    return `<div class="ash-field"><span class="ash-field__label">${esc(this.label)}${this.optional ? ' <small>(optional)</small>' : ''}</span><slot></slot>${note}</div>`;
  }
  afterRender() {
    // A <label> can't reach into another shadow root, so hand the label to the control as its accessible name.
    const slot = this.shadowRoot.querySelector('slot');
    const name = () => {
      for (const el of slot.assignedElements()) {
        if ('label' in el && !el.label) el.label = this.label;
        else if (!('label' in el) && !el.getAttribute('aria-label')) el.setAttribute('aria-label', this.label);
      }
    };
    slot.addEventListener('slotchange', name);
    name();
  }
}

export class AshCheckbox extends AshElement {
  static props = { checked: [B, false], indeterminate: [B, false], label: [S, ''], ariaLabel: [S, ''], disabled: [B, false] };
  static delegatesFocus = true;
  static hostCss = ':host{display:inline-flex}';
  template() {
    const aria = !this.label && this.ariaLabel ? ` aria-label="${esc(this.ariaLabel)}"` : '';
    return `<label class="ash-check"><input type="checkbox" class="ash-check__box"${this.checked ? ' checked' : ''}${this.disabled ? ' disabled' : ''}${aria}>${this.label ? `<span>${esc(this.label)}</span>` : ''}</label>`;
  }
  afterRender() { this.shadowRoot.querySelector('input').indeterminate = !!this.indeterminate; }
  propChanged(name) {
    const box = this.shadowRoot.querySelector('input');
    if (box && name === 'checked') { box.checked = !!this.checked; return; }
    if (box && name === 'indeterminate') { box.indeterminate = !!this.indeterminate; return; }
    this.requestRender();
  }
  onChange(e) {
    this._p.checked = e.target.checked;
    this._p.indeterminate = false;
    this._reflecting = true; this.toggleAttribute('checked', e.target.checked); this.removeAttribute('indeterminate'); this._reflecting = false;
    this.emit('change', { checked: e.target.checked });
  }
}

export class AshSegmentedControl extends AshElement {
  static props = { options: [J, []], value: [S, ''], size: [S, 'md'], fill: [B, false], label: [S, ''] };
  static hostCss = ':host{display:inline-flex}:host([fill]){display:flex}';
  template() {
    const cls = ['ash-seg'];
    if (this.size === 'sm') cls.push('ash-seg--sm');
    if (this.fill) cls.push('ash-seg--fill');
    const items = (this.options || []).map((o) => `<button type="button" class="ash-seg__item" data-act="pick" data-value="${esc(o.value)}" aria-pressed="${String(o.value) === String(this.value)}">${esc(o.label)}${o.count != null ? ' ' + count(o.count, o.tone || 'neutral') : ''}</button>`).join('');
    return `<div class="${cls.join(' ')}" role="group"${this.label ? ` aria-label="${esc(this.label)}"` : ''}>${items}</div>`;
  }
  onAct(_a, el) {
    this.value = el.dataset.value;
    this.emit('change', { value: this.value });
  }
}

export class AshCommentBox extends AshElement {
  static props = { placeholder: [S, 'Add a comment'] };
  static hostCss = BLOCK;
  template() {
    return `<form class="ash-comment" data-act="noop"><input type="text" placeholder="${esc(this.placeholder)}" aria-label="${esc(this.placeholder)}"><button type="submit" class="ash-comment__send" aria-label="Send comment" disabled>${icon('arrow-up')}</button></form>`;
  }
  afterRender() {
    const form = this.shadowRoot.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const value = input.value.trim();
      if (!value) return;
      this.emit('submit', { value });
      input.value = '';
      form.querySelector('button').disabled = true;
    });
  }
  onInput(e) {
    e.stopPropagation();
    this.shadowRoot.querySelector('button').disabled = !e.target.value.trim();
  }
}

/* =========================== Status and badges =========================== */

export class AshChip extends AshElement {
  static props = { tone: [S, 'neutral'], icon: [S, ''] };
  template() { return `<span class="ash-chip ash-chip--${esc(this.tone)}">${this.icon ? icon(this.icon) : ''}<slot></slot></span>`; }
}

export class AshCount extends AshElement {
  static props = { value: [S, ''], tone: [S, 'neutral'], solid: [B, false] };
  template() { return count(this.value, this.tone, this.solid); }
}

export class AshTag extends AshElement {
  static props = { tone: [S, 'neutral'] };
  template() { return `<span class="ash-tag ash-tag--${esc(this.tone)}"><slot></slot></span>`; }
}

export class AshStatusIcon extends AshElement {
  static props = { status: [S, 'idle'], size: [S, 'md'], label: [S, ''] };
  static hostCss = ':host{display:inline-flex}';
  template() { return statusIcon(this.status, this.size, this.label); }
}

export class AshStageIcon extends AshElement {
  static props = { stage: [S, 'qual'], boxed: [B, false] };
  static hostCss = ':host{display:inline-flex}';
  template() { return stageIcon(this.stage, this.boxed); }
}

export class AshIcon extends AshElement {
  static props = { name: [S, ''], size: [N, 16], label: [S, ''] };
  static hostCss = ':host{display:inline-flex;vertical-align:middle}';
  template() {
    const aria = this.label ? `role="img" aria-label="${esc(this.label)}"` : 'aria-hidden="true"';
    return `<span class="ash-icon" style="--ash-icon-size:${Number(this.size) || 16}px" ${aria}>${icon(this.name)}</span>`;
  }
}

export class AshAvatar extends AshElement {
  static props = { name: [S, ''], variant: [S, 'person'], size: [S, 'sm'] };
  static hostCss = ':host{display:inline-flex}';
  template() { return avatar(this.name, this.variant, this.size); }
}

export class AshActivityDot extends AshElement {
  static props = { label: [S, 'New activity'], hang: [B, false] };
  template() { return `<span class="ash-dot${this.hang ? ' ash-dot--hang' : ''}" role="img" aria-label="${esc(this.label)}" title="${esc(this.label)}"></span>`; }
}

export class AshTooltip extends AshElement {
  static props = { text: [S, ''], placement: [S, 'top'] };
  template() {
    return `<span class="ash-tip${this.placement === 'bottom' ? ' ash-tip--below' : ''}" tabindex="0" aria-describedby="tip"><slot></slot><span class="ash-tip__bubble" id="tip" role="tooltip">${esc(this.text)}</span></span>`;
  }
}

export class AshVerifyCheck extends AshElement {
  static props = { status: [S, 'verified'], label: [S, ''] };
  template() {
    const words = { verified: 'Verified', unverified: 'Not verified', checking: 'Checking' };
    return `<span class="ash-verify ash-verify--${esc(this.status)}" title="${esc(words[this.status] || '')}">${icon(VERIFY_ICON[this.status] || 'check-circle')}<span>${esc(this.label)}</span><span class="ash-sr">, ${esc(words[this.status] || '')}</span></span>`;
  }
}

export class AshProgressBar extends AshElement {
  static props = { segments: [J, []], max: [N, 0], label: [S, ''] };
  static hostCss = BLOCK;
  template() {
    const segs = segmentWidths(this.segments || [], Number(this.max) || 0).map((s) => `<span class="ash-progress__seg ash-progress__seg--${esc(s.tone || 'run')}" style="width:${s.pct.toFixed(2)}%"></span>`).join('');
    return `<div class="ash-progress" role="img" aria-label="${esc(this.label)}">${segs}</div>`;
  }
}

export class AshToast extends AshElement {
  static props = { message: [S, ''], open: [B, false], duration: [N, 3200], inline: [B, false] };
  template() {
    return `<div class="ash-toast${this.inline ? ' ash-toast--inline' : ''}${this.open ? ' is-open' : ''}" role="status" aria-live="polite">${esc(this.message)}</div>`;
  }
  afterRender() {
    clearTimeout(this._t);
    if (this.open && Number(this.duration) > 0) {
      this._t = setTimeout(() => { this.open = false; this.emit('close'); }, Number(this.duration));
    }
  }
  /** Show a message: toast.show('Assigned to J. Park'). */
  show(message) { if (message != null) this.message = message; this.open = true; }
}

export class AshEmptyState extends AshElement {
  static props = { heading: [S, ''], description: [S, ''] };
  static hostCss = BLOCK;
  template() {
    return `<div class="ash-empty"><b>${esc(this.heading)}</b>${this.description ? `<p>${esc(this.description)}</p>` : ''}<slot></slot></div>`;
  }
}

/* ============================== Data display ============================== */

export class AshDataTable extends AshElement {
  static props = {
    columns: [J, []], rows: [J, []], rowKey: [S, 'id'], sortKey: [S, ''], sortDir: [S, 'asc'],
    selectable: [B, false], selected: [J, []], clickableRows: [B, false], emptyText: [S, 'No rows match.'], label: [S, '']
  };
  static hostCss = BLOCK;
  template() {
    const cols = this.columns || [];
    const rows = this.rows || [];
    const sel = this.selected || [];
    const key = this.rowKey;
    const st = selectionState(rows, sel, key);
    const head = cols.map((c) => {
      const cls = [c.align === 'end' ? 'ash-table__num' : '', c.sticky ? 'ash-table__sticky' : ''].filter(Boolean).join(' ');
      const style = c.width ? ` style="width:${esc(c.width)}"` : '';
      const active = this.sortKey === c.key;
      const sort = active ? (this.sortDir === 'desc' ? 'descending' : 'ascending') : 'none';
      const inner = c.sortable
        ? `<button type="button" class="ash-table__sort${active ? ' is-' + (this.sortDir === 'desc' ? 'desc' : 'asc') : ''}" data-act="sort" data-key="${esc(c.key)}">${esc(c.label)}</button>`
        : esc(c.label);
      return `<th scope="col"${cls ? ` class="${cls}"` : ''}${style}${c.sortable ? ` aria-sort="${sort}"` : ''}>${inner}</th>`;
    }).join('');
    const selHead = this.selectable ? `<th class="ash-table__sel"><input type="checkbox" class="ash-check__box" data-act="all" aria-label="Select all rows"${st.all ? ' checked' : ''}></th>` : '';
    const body = rows.length ? rows.map((r, i) => {
      const k = r[key];
      const isSel = sel.includes(k);
      const tds = cols.map((c) => {
        const v = r[c.key];
        const cls = [c.align === 'end' ? 'ash-table__num' : '', c.sticky ? 'ash-table__sticky' : '', c.mono ? 'ash-mono' : ''].filter(Boolean).join(' ');
        // html columns render trusted markup as-is; everything else is escaped text.
        return `<td${cls ? ` class="${cls}"` : ''}>${c.html ? (v ?? '') : esc(v ?? '')}</td>`;
      }).join('');
      const selCell = this.selectable ? `<td class="ash-table__sel"><input type="checkbox" class="ash-check__box" data-act="row" data-i="${i}" aria-label="Select row ${esc(k)}"${isSel ? ' checked' : ''}></td>` : '';
      const trCls = [isSel ? 'is-selected' : '', this.clickableRows ? 'is-clickable' : ''].filter(Boolean).join(' ');
      return `<tr data-i="${i}"${trCls ? ` class="${trCls}"` : ''}${this.clickableRows ? ' data-act="rowclick"' : ''}>${selCell}${tds}</tr>`;
    }).join('') : `<tr class="ash-table__empty"><td colspan="${cols.length + (this.selectable ? 1 : 0)}">${esc(this.emptyText)}</td></tr>`;
    return `<div class="ash-table-wrap"><table class="ash-table"${this.label ? ` aria-label="${esc(this.label)}"` : ''}><thead><tr>${selHead}${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  afterRender() {
    const all = this.shadowRoot.querySelector('[data-act="all"]');
    if (all) all.indeterminate = selectionState(this.rows || [], this.selected || [], this.rowKey).some;
  }
  onAct(a, el) {
    if (a === 'sort') {
      const s = nextSort(this.sortKey, this.sortDir, el.dataset.key);
      this._p.sortKey = s.key; this._p.sortDir = s.dir; this.render();
      this.emit('sort', { key: s.key, dir: s.dir });
    } else if (a === 'all') {
      this._p.selected = toggleAll(this.rows || [], this.selected || [], this.rowKey); this.render();
      this.emit('selection-change', { selected: this._p.selected });
    } else if (a === 'row') {
      const row = this.rows[Number(el.dataset.i)];
      this._p.selected = toggleKey(this.selected || [], row[this.rowKey]); this.render();
      this.emit('selection-change', { selected: this._p.selected });
    } else if (a === 'rowclick') {
      this.emit('row-click', { row: this.rows[Number(el.dataset.i)] });
    }
  }
}

export class AshKeyValueList extends AshElement {
  static props = { items: [J, []], variant: [S, 'grid'], columns: [N, 2] };
  static hostCss = BLOCK;
  template() {
    const items = (this.items || []).map((it) => `<div class="ash-kv__item"><dt>${esc(it.label)}</dt><dd${it.mono ? ' class="ash-mono"' : ''}>${esc(it.value)}</dd></div>`).join('');
    return `<dl class="ash-kv${this.variant === 'inline' ? ' ash-kv--inline' : ''}" style="--ash-kv-cols:${Number(this.columns) || 2}">${items}</dl>`;
  }
}

export class AshStageCell extends AshElement {
  static props = { stage: [S, 'qual'], name: [S, ''], time: [S, ''], since: [S, ''], movedAhead: [B, false], movedReason: [S, ''] };
  template() {
    const name = this.name || (STAGE_META[this.stage] || {}).name || '';
    const sub = (this.time ? timeInStage(this.time, this.since) : '') + (this.movedAhead ? `<span class="ash-stage-cell__moved" tabindex="0" title="${esc(this.movedReason || 'Moved ahead before the previous stage closed')}">Moved ahead</span>` : '');
    return `<div class="ash-stage-cell"><span class="ash-stage-cell__name">${stageIcon(this.stage)}<span>${esc(name)}</span></span>${sub ? `<span class="ash-stage-cell__sub">${sub}</span>` : ''}</div>`;
  }
}

function worstStatus(stage) {
  if (stage.state === 'done') return 'done';
  if (stage.state === 'idle') return 'idle';
  const c = orderedCounts(stage.counts);
  return c.length ? c[0][0] : 'run';
}

export class AshStageChits extends AshElement {
  static props = { stages: [J, []] };
  template() {
    const stages = this.stages || [];
    const chits = visibleChits(stages).map((s) => {
      const meta = STAGE_META[s.id] || { icon: 'stages', name: s.name };
      const counts = orderedCounts(s.counts);
      const cls = ['ash-chit'];
      if (s.state === 'done') cls.push('is-done');
      if (s.state === 'current') cls.push('is-current');
      if (counts.length && s.state !== 'done') cls.push('has-counts');
      const tail = s.state === 'done'
        ? icon('check-sm', 'ash-chit__check')
        : counts.map(([st, n]) => count(n, STATUS_META[st].countTone, true)).join('');
      return `<span class="${cls.join(' ')}">${icon(meta.icon)}${tail}</span>`;
    }).join('');
    const rows = stages.map((s) => {
      const counts = orderedCounts(s.counts);
      const line = s.state === 'done' ? 'Complete' : s.state === 'idle' ? 'Not started' : counts.length ? counts.map(([st, n]) => `${n} ${STATUS_META[st].label.toLowerCase()}`).join(' · ') : 'In progress';
      return `<div class="ash-chits__row">${statusIcon(worstStatus(s), 'sm')}<div><div class="ash-chits__name">${esc(s.name)}${s.state === 'current' ? '<small class="ash-chits__cur">Current</small>' : ''}${s.time ? timeInStage(s.time, s.since) : ''}</div><div class="ash-chits__line">${esc(line)}</div></div></div>`;
    }).join('');
    const summary = stages.map((s) => `${s.name}: ${s.state === 'done' ? 'complete' : s.state === 'idle' ? 'not started' : orderedCounts(s.counts).map(([st, n]) => n + ' ' + STATUS_META[st].label.toLowerCase()).join(', ') || 'in progress'}`).join('; ');
    return `<div class="ash-chits" tabindex="0" aria-label="${esc(summary)}">${chits}<div class="ash-chits__pop" role="tooltip"><div class="ash-label">Stages</div>${rows}</div></div>`;
  }
}

export class AshTimeInStage extends AshElement {
  static props = { value: [S, ''], since: [S, ''] };
  template() { return timeInStage(this.value, this.since); }
}

export class AshActivityFeed extends AshElement {
  static props = { items: [J, []] };
  static hostCss = BLOCK;
  template() {
    const items = (this.items || []).map((it) => {
      const kind = it.kind || 'event';
      const ic = kind === 'note' ? esc(initials(it.author)) : FEED_ICON[kind] ? icon(FEED_ICON[kind]) : '';
      const meta = `${esc(it.date || '')}${it.stage ? ` · <span class="ash-feed__stage">${esc(it.stage)}</span>` : ''}`;
      const text = kind === 'note'
        ? ''
        : `<p class="ash-feed__text">${it.actor ? `<b>${esc(it.actor)}</b> ` : ''}${esc(it.text || '')}${it.statusChip ? ' ' + chip(it.statusChip, 'wait') : ''}</p>`;
      const sub = it.sub ? `<p class="ash-feed__sub">${esc(it.sub)}</p>` : '';
      const chips = it.chips && it.chips.length ? `<div class="ash-feed__chips">${it.chips.map((c) => chip(c, 'done', 'check-sm')).join('')}</div>` : '';
      const comment = it.comment ? `<div class="ash-feed__comment"><b>${esc(it.author || '')}</b>${esc(it.comment)}</div>` : '';
      return `<li class="ash-feed__item ash-feed__item--${esc(kind)}"><span class="ash-feed__icon" aria-hidden="true">${ic}</span><div><div class="ash-feed__meta">${meta}</div>${text}${sub}${chips}${comment}</div></li>`;
    }).join('');
    return `<ol class="ash-feed">${items}</ol>`;
  }
}

export class AshDocumentList extends AshElement {
  static props = { items: [J, []] };
  static hostCss = BLOCK;
  template() {
    const words = { done: 'Received', missing: 'Missing' };
    const items = (this.items || []).map((d, i) => `<li><button type="button" class="ash-doc" data-act="open" data-i="${i}"><span class="ash-doc__icon" aria-hidden="true">${icon(d.icon || 'document')}</span><span class="ash-doc__text"><b>${esc(d.title)}</b><small>${esc(d.meta || '')}</small></span>${d.state ? `<span class="ash-doc__state ash-doc__state--${esc(d.state)}" title="${esc(words[d.state] || '')}">${icon(DOC_STATE_ICON[d.state] || '')}<span class="ash-sr">${esc(words[d.state] || '')}</span></span>` : ''}</button></li>`).join('');
    return `<ul class="ash-docs">${items}</ul>`;
  }
  onAct(_a, el) { this.emit('open', { index: Number(el.dataset.i) }); }
}

export class AshWorkloadRow extends AshElement {
  static props = { name: [S, ''], attention: [N, 0], waiting: [N, 0], max: [N, 0], selected: [B, false], unassigned: [B, false] };
  static hostCss = BLOCK;
  static delegatesFocus = true;
  template() {
    const a = Number(this.attention) || 0, w = Number(this.waiting) || 0;
    const caption = [a ? `${a} need${a === 1 ? 's' : ''} attention` : '', w ? `${w} waiting` : ''].filter(Boolean).join(' · ') || 'Nothing open';
    const bar = segmentWidths([{ value: a, tone: 'you' }, { value: w, tone: 'wait' }], Number(this.max) || a + w)
      .map((s) => `<span class="ash-progress__seg ash-progress__seg--${s.tone}" style="width:${s.pct.toFixed(2)}%"></span>`).join('');
    return `<button type="button" class="ash-workload" aria-pressed="${!!this.selected}"><span class="ash-workload__head">${avatar(this.name, this.unassigned ? 'unassigned' : 'person', 'sm')}<span>${esc(this.name)}</span><b>${a + w}</b></span><span class="ash-progress" aria-hidden="true">${bar}</span><span class="ash-workload__caption">${esc(caption)}</span></button>`;
  }
}

/* ========================= Layout and navigation ========================= */

export class AshTopNav extends AshElement {
  static props = { brand: [S, 'ashvin'], items: [J, []], more: [J, []], value: [S, ''] };
  static hostCss = BLOCK;
  template() {
    const items = (this.items || []).map((it) => `<button type="button" class="ash-nav__item${it.value === this.value ? ' is-active' : ''}" data-act="nav" data-value="${esc(it.value)}"${it.value === this.value ? ' aria-current="page"' : ''}>${esc(it.label)}</button>`).join('');
    const moreActive = (this.more || []).some((m) => m.value === this.value);
    const open = this.isOpen('more');
    const more = this.more && this.more.length
      ? `<span class="ash-nav__more">${menuWrap('more', open, 'start', `<button type="button" class="ash-nav__item${moreActive ? ' is-active' : ''}" data-menu-toggle="more" aria-haspopup="menu" aria-expanded="${open}">More${icon('chevron-down')}</button>`, this.more.map((m) => ({ ...m, selected: m.value === this.value })), 'More')}</span>`
      : '';
    return `<nav class="ash-nav" aria-label="Main"><slot name="brand"><span class="ash-nav__brand">${icon('brand-arc')}<span>${esc(this.brand)}</span></span></slot>${items}${more}</nav>`;
  }
  onAct(_a, el) { this.value = el.dataset.value; this.emit('navigate', { value: this.value }); }
  onMenuSelect(_id, value) { this.value = value; this.emit('navigate', { value }); }
}

export class AshPageHeader extends AshElement {
  static props = { heading: [S, ''], status: [J, null], subtitle: [S, ''], back: [S, ''], fields: [J, []] };
  static hostCss = BLOCK;
  template() {
    const back = this.back ? `<button type="button" class="ash-icon-btn" data-act="back" aria-label="${esc(this.back)}" title="${esc(this.back)}">${icon('chevron-left')}</button>` : '';
    const status = this.status && this.status.label ? chip(this.status.label, this.status.tone || 'neutral') : '';
    const fields = (this.fields || []).map((f) => `<div class="ash-kv__item"><dt>${esc(f.label)}</dt><dd>${f.copy ? `<ash-copy-button value="${esc(f.value)}" label="Copy ${esc(f.label.toLowerCase())}"></ash-copy-button>` : `<span${f.mono ? ' class="ash-mono"' : ''}>${esc(f.value)}</span>`}</dd></div>`).join('');
    return `<header class="ash-page-header"><div class="ash-page-header__lead">${back}<div class="ash-page-header__title"><h1>${esc(this.heading)}${status}</h1>${this.subtitle ? `<p>${esc(this.subtitle)}</p>` : ''}</div></div>${fields ? `<dl class="ash-kv ash-kv--inline ash-page-header__fields">${fields}</dl>` : ''}<div class="ash-page-header__actions"><slot name="actions"></slot></div></header>`;
  }
  onAct() { this.emit('back'); }
}

export class AshPanelTools extends AshElement {
  static props = { cardsCollapsed: [B, false], leftOpen: [B, true], rightOpen: [B, true] };
  template() {
    const panels = this.leftOpen || this.rightOpen;
    const b = (control, ic, label, pressed) => `<button type="button" class="ash-icon-btn ash-icon-btn--ghost" data-act="${control}" aria-label="${esc(label)}" title="${esc(label)}"${pressed ? ' aria-pressed="true"' : ''}>${icon(ic)}</button>`;
    return `<div class="ash-panel-tools" role="toolbar" aria-label="Layout">${b('cards', this.cardsCollapsed ? 'expand-all' : 'collapse-all', this.cardsCollapsed ? 'Expand all cards' : 'Collapse all cards')}${b('panels', panels ? 'collapse-panels' : 'expand-panels', panels ? 'Collapse both panels' : 'Expand both panels')}<span class="ash-panel-tools__sep"></span>${b('left', 'panel-left', this.leftOpen ? 'Collapse left panel' : 'Expand left panel', !this.leftOpen)}${b('right', 'panel-right', this.rightOpen ? 'Collapse right panel' : 'Expand right panel', !this.rightOpen)}</div>`;
  }
  onAct(control) {
    if (control === 'cards') this._p.cardsCollapsed = !this.cardsCollapsed;
    if (control === 'panels') { const open = !(this.leftOpen || this.rightOpen); this._p.leftOpen = open; this._p.rightOpen = open; }
    if (control === 'left') this._p.leftOpen = !this.leftOpen;
    if (control === 'right') this._p.rightOpen = !this.rightOpen;
    this.render();
    this.emit('toggle', { control });
  }
}

export class AshSideCard extends AshElement {
  static props = { heading: [S, ''], icon: [S, ''], count: [S, ''], chip: [J, null], collapsed: [B, false], summary: [S, ''], draggable: [B, true] };
  static hostCss = BLOCK;
  template() {
    const extra = (this.count ? count(this.count) : '') + (this.chip && this.chip.label ? chip(this.chip.label, this.chip.tone || 'neutral') : '');
    const grip = this.draggable ? `<button type="button" class="ash-grip" data-act="grip" aria-label="Drag to move ${esc(this.heading)}">${icon('grip')}</button>` : '';
    const fold = `<button type="button" class="ash-side-card__fold" data-act="fold" aria-expanded="${!this.collapsed}" aria-label="${this.collapsed ? 'Expand' : 'Collapse'} ${esc(this.heading)}">${icon(this.collapsed ? 'unfold' : 'fold')}</button>`;
    return `<section class="ash-side-card${this.collapsed ? ' is-collapsed' : ''}" aria-label="${esc(this.heading)}"><div class="ash-side-card__head">${this.icon ? `<span class="ash-side-card__icon" aria-hidden="true">${icon(this.icon)}</span>` : ''}<h2 class="ash-label">${esc(this.heading)}</h2>${extra}<span class="ash-side-card__tools">${grip}${fold}</span></div>${this.collapsed && this.summary ? `<div class="ash-side-card__summary">${esc(this.summary)}</div>` : ''}<div class="ash-side-card__body"><slot></slot></div></section>`;
  }
  onAct(a) {
    if (a !== 'fold') return;
    this.collapsed = !this.collapsed;
    this.emit('toggle', { collapsed: this.collapsed });
  }
}

export class AshSectionCard extends AshElement {
  static props = { heading: [S, ''], count: [S, ''], countTone: [S, 'neutral'], meta: [S, ''], collapsible: [B, false], collapsed: [B, false] };
  static hostCss = BLOCK;
  template() {
    const label = `<h3 class="ash-label">${esc(this.heading)}</h3>${this.count !== '' ? count(this.count, this.countTone) : ''}${this.meta ? `<span class="ash-section__meta">${esc(this.meta)}</span>` : ''}`;
    const head = this.collapsible
      ? `<div class="ash-section__head"><button type="button" class="ash-section__toggle" data-act="fold" aria-expanded="${!this.collapsed}">${label}<span class="ash-section__chev" aria-hidden="true"></span></button></div>`
      : `<div class="ash-section__head">${label}<span class="ash-section__aside"><slot name="aside"></slot></span></div>`;
    return `<section class="ash-section${this.collapsed ? ' is-collapsed' : ''}">${head}<div class="ash-section__body"><slot></slot></div></section>`;
  }
  onAct() { this.collapsed = !this.collapsed; this.emit('toggle', { collapsed: this.collapsed }); }
}

export class AshStageTabs extends AshElement {
  static props = { stages: [J, []], value: [S, ''] };
  static hostCss = BLOCK;
  template() {
    const tabs = (this.stages || []).map((s) => {
      const sel = s.id === this.value;
      const line = stageTabLine(s);
      const small = line.kind === 'done' ? '<small class="is-done">Complete</small>'
        : line.kind === 'idle' ? '<small>Not started</small>'
        : `<small>${line.items.map(([st, n]) => `<span class="ash-stage-tab__status ash-stage-tab__status--${st}">${count(n, STATUS_META[st].countTone, true)}${esc(STATUS_META[st].label)}</span>`).join('') || 'In progress'}</small>`;
      return `<button type="button" role="tab" class="ash-stage-tab${sel ? ' is-active' : ''}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-act="tab" data-value="${esc(s.id)}"><b>${esc(s.name)}${s.time ? timeInStage(s.time, s.since) : ''}</b>${small}</button>`;
    }).join('');
    return `<div class="ash-stage-tabs" role="tablist" aria-label="Stages">${tabs}</div>`;
  }
  onAct(_a, el) { this.value = el.dataset.value; this.emit('change', { value: this.value }); }
  onKey(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ids = (this.stages || []).map((s) => s.id);
    const i = ids.indexOf(this.value);
    const next = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    this.value = next;
    this.emit('change', { value: next });
    queueMicrotask(() => { const t = this.shadowRoot.querySelector('[aria-selected="true"]'); if (t) t.focus(); });
  }
}

export class AshTaskCard extends AshElement {
  static props = {
    status: [S, 'idle'], heading: [S, ''], reason: [S, ''], meta: [S, ''], action: [S, ''],
    menu: [J, []], assignee: [S, null], people: [J, []], subtasks: [J, []]
  };
  static hostCss = BLOCK;
  constructor() {
    super();
    this.shadowRoot.addEventListener('ash-change', (e) => {
      if (!e.target.matches('ash-assignee-picker')) return;
      e.stopPropagation();
      this._p.assignee = e.detail.value;
      this.emit('assign', { name: e.detail.value });
    });
  }
  template() {
    const st = this.status;
    const primary = st === 'you' || st === 'rej';
    const menu = this.menu || [];
    let actions = '';
    if (this.action && menu.length) actions += `<ash-split-button label="${esc(this.action)}" variant="${primary ? 'primary' : 'secondary'}" items="${attrJson(menu)}"></ash-split-button>`;
    else if (this.action) actions += `<ash-button size="sm" variant="${primary ? 'primary' : 'secondary'}" data-act="main">${esc(this.action)}</ash-button>`;
    else if (menu.length) actions += `<ash-menu align="end" items="${attrJson(menu)}"></ash-menu>`;
    if (this.assignee !== null && this.assignee !== undefined) actions += `<ash-assignee-picker value="${esc(this.assignee)}" people="${attrJson(this.people || [])}"></ash-assignee-picker>`;
    const subs = (this.subtasks || []).length
      ? `<ul class="ash-task__subs" aria-label="Sub-tasks of ${esc(this.heading)}">${this.subtasks.map((s, i) => `<li class="ash-subtask">${statusIcon(s.status || 'idle', 'sm')}<span class="ash-subtask__text">${esc(s.text)}</span>${s.action ? `<button type="button" class="ash-btn ash-btn--secondary ash-btn--sm" data-act="sub" data-i="${i}">${esc(s.action)}</button>` : ''}</li>`).join('')}</ul>`
      : '';
    return `<article class="ash-task ash-task--${esc(st)}">${statusIcon(st, 'md')}<div class="ash-task__main"><h4 class="ash-task__title">${esc(this.heading)}</h4>${this.reason ? `<p class="ash-task__why">${esc(this.reason)}</p>` : ''}${this.meta ? `<p class="ash-task__meta">${esc(this.meta)}</p>` : ''}</div>${actions ? `<div class="ash-task__actions">${actions}</div>` : ''}${subs}</article>`;
  }
  onAct(a, el) {
    if (a === 'main') this.emit('action');
    if (a === 'sub') this.emit('subaction', { index: Number(el.dataset.i) });
  }
}

export class AshToolbar extends AshElement {
  static hostCss = BLOCK;
  template() {
    return `<div class="ash-toolbar" role="toolbar"><div class="ash-toolbar__search"><slot name="search"></slot></div><slot></slot><div class="ash-toolbar__end"><slot name="end"></slot></div></div>`;
  }
  afterRender() {
    // Hide the search and end areas when nothing is slotted into them.
    for (const slot of this.shadowRoot.querySelectorAll('slot[name]')) {
      const sync = () => slot.parentElement.classList.toggle('is-empty', !slot.assignedElements().length);
      slot.addEventListener('slotchange', sync);
      sync();
    }
  }
}

export class AshFilterPanel extends AshElement {
  static props = { categories: [J, []], value: [J, {}], open: [B, false], align: [S, 'end'] };
  static hostCss = ':host{display:inline-flex}';
  constructor() { super(); this._cat = null; this._q = ''; }
  get _active() {
    const cats = this.categories || [];
    return cats.find((c) => c.key === this._cat) || cats[0];
  }
  template() {
    const cats = this.categories || [];
    const value = this.value || {};
    const n = activeFilterCount(cats, value);
    const open = this.isOpen('f');
    const trigger = `<button type="button" class="ash-ctl${n ? ' is-active' : ''}" data-menu-toggle="f" aria-haspopup="dialog" aria-expanded="${open}">${icon('sliders')}<span>Filters</span>${n ? count(n, 'neutral', true).replace('ash-count--neutral', 'ash-count--run') : ''}</button>`;
    let panel = '';
    if (open && cats.length) {
      const cur = this._active;
      const nav = cats.map((c) => {
        const sum = filterSummary(c, value[c.key]);
        return `<button type="button" class="ash-filters__cat${c === cur ? ' is-active' : ''}" data-act="cat" data-key="${esc(c.key)}"><span>${esc(c.label)}</span>${sum ? `<small>${esc(sum)}</small>` : ''}</button>`;
      }).join('');
      const v = value[cur.key];
      const picked = Array.isArray(v) ? v : v ? [v] : [];
      const q = this._q.trim().toLowerCase();
      const opts = cur.options.filter((o) => !q || o.label.toLowerCase().includes(q)).map((o) => `<button type="button" class="ash-filters__opt" data-act="opt" data-value="${esc(o.value)}" aria-pressed="${picked.includes(o.value)}"><span class="ash-filters__tick" aria-hidden="true"></span><span>${esc(o.label)}</span>${o.count != null ? `<b>${esc(o.count)}</b>` : ''}</button>`).join('') || '<div class="ash-empty">No matches</div>';
      const search = cur.searchable ? `<label class="ash-search">${icon('search')}<input type="search" data-role="q" placeholder="Search ${esc(cur.label.toLowerCase())}" aria-label="Search ${esc(cur.label.toLowerCase())}" value="${esc(this._q)}"></label>` : '';
      panel = `<div class="ash-filters__panel" role="dialog" aria-label="Filters"><div class="ash-filters__nav">${nav}</div><div class="ash-filters__body"><div class="ash-filters__head"><span>${esc(cur.label)}</span><small>${cur.multi ? 'Pick any' : 'Pick one'}</small>${picked.length ? '<button type="button" class="ash-btn ash-btn--link" data-act="clearcat">Clear</button>' : ''}</div>${search}<div class="ash-filters__options">${opts}</div></div><div class="ash-filters__foot">${n ? '<button type="button" class="ash-btn ash-btn--link" data-act="clearall">Clear all</button>' : '<span></span>'}<button type="button" class="ash-btn ash-btn--sm" data-act="done">Done</button></div></div>`;
    }
    return `<div class="ash-filters${this.align === 'start' ? ' ash-filters--start' : ''}" data-menu-root="f">${trigger}${panel}</div>`;
  }
  afterRender() {
    if (this.open && !this.isOpen('f')) { this.openMenu('f'); return; }
    if (this._refocusQ) {
      const q = this.shadowRoot.querySelector('[data-role="q"]');
      if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      this._refocusQ = false;
    }
  }
  propChanged(name) {
    if (name === 'open') {
      if (this.open && !this.isOpen('f')) this.openMenu('f');
      else if (!this.open && this.isOpen('f')) this.closeMenu();
      return;
    }
    this.requestRender();
  }
  menuChanged(_id, open) {
    if (this._p.open !== open) { this._p.open = open; this._reflecting = true; this.toggleAttribute('open', open); this._reflecting = false; }
    this.emit('open-change', { open });
  }
  _set(value) { this._p.value = value; this.render(); this.emit('change', { value }); }
  onAct(a, el) {
    const cur = this._active;
    const value = { ...(this.value || {}) };
    if (a === 'cat') { this._cat = el.dataset.key; this._q = ''; this.render(); }
    if (a === 'opt') { value[cur.key] = toggleFilter(cur, value[cur.key], el.dataset.value); this._set(value); }
    if (a === 'clearcat') { delete value[cur.key]; this._set(value); }
    if (a === 'clearall') this._set({});
    if (a === 'done') this.closeMenu();
  }
  onInput(e) {
    if (e.target.dataset.role !== 'q') return;
    e.stopPropagation();
    this._q = e.target.value; this._refocusQ = true; this.render();
  }
}

export class AshFilterChips extends AshElement {
  static props = { chips: [J, []] };
  static hostCss = BLOCK;
  template() {
    const chips = this.chips || [];
    if (!chips.length) return '';
    return `<div class="ash-chips">${chips.map((c) => `<span class="ash-fchip">${esc(c.label)}: ${esc(c.value)}<button type="button" data-act="remove" data-key="${esc(c.key)}" aria-label="Remove ${esc(c.label)} filter">${icon('x')}</button></span>`).join('')}<button type="button" class="ash-btn ash-btn--link" data-act="clear">Clear all</button></div>`;
  }
  onAct(a, el) { if (a === 'remove') this.emit('remove', { key: el.dataset.key }); else this.emit('clear'); }
}

export class AshBulkBar extends AshElement {
  static props = { count: [N, 0], noun: [S, 'selected'] };
  static hostCss = BLOCK;
  template() {
    return `<div class="ash-bulk" role="toolbar" aria-label="Bulk actions"><span class="ash-bulk__count" aria-live="polite">${Number(this.count) || 0} ${esc(this.noun)}</span><slot></slot><div class="ash-bulk__end"><button type="button" class="ash-btn ash-btn--link" data-act="clear">Clear selection</button></div></div>`;
  }
  onAct() { this.emit('clear'); }
}

export class AshAssigneePicker extends AshElement {
  static props = { value: [S, ''], people: [J, []], readonly: [B, false], showName: [B, false] };
  template() {
    const name = this.value;
    const variant = !name ? 'unassigned' : name === 'Ashvin' ? 'ashvin' : 'person';
    const face = avatar(name, variant, 'md') + (this.showName ? `<span>${esc(name || 'Unassigned')}</span>` : '');
    if (this.readonly) return `<span class="ash-assignee__name">${face}</span>`;
    const open = this.isOpen('a');
    const items = [{ heading: 'Assign to' }, ...(this.people || []).map((p) => ({ label: p, value: p, selected: p === name }))];
    if (name) items.push({ separator: true }, { label: 'Unassign', value: '' });
    const trigger = `<button type="button" class="ash-assignee${this.showName ? ' ash-assignee__name' : ''}" data-menu-toggle="a" aria-haspopup="menu" aria-expanded="${open}" aria-label="Owner: ${esc(name || 'Unassigned')}. Change owner">${face}</button>`;
    return menuWrap('a', open, 'end', trigger, items, 'Assign to');
  }
  onMenuSelect(_id, value) { this.value = value; this.emit('change', { value }); }
}

export class AshCollapsedRail extends AshElement {
  static props = { items: [J, []] };
  template() {
    return `<div class="ash-rail">${(this.items || []).map((it, i) => `<button type="button" class="ash-icon-btn ash-icon-btn--ghost" data-act="expand" data-i="${i}" aria-label="Show ${esc(it.label)}" title="${esc(it.label)}">${icon(it.icon)}</button>`).join('')}</div>`;
  }
  onAct(_a, el) { this.emit('expand', { index: Number(el.dataset.i) }); }
}

/* =============================== Overlays =============================== */

let dialogId = 0;
export class AshDialog extends AshElement {
  static props = { open: [B, false], heading: [S, ''], context: [S, ''], note: [S, ''], width: [N, 480], inline: [B, false] };
  static hostCss = ':host{display:contents}:host([inline]){display:block}';
  constructor() { super(); this._id = 'obd' + ++dialogId; }
  template() {
    if (!this.open) return '';
    return `<div class="ash-scrim${this.inline ? ' ash-scrim--inline' : ''}" data-act="scrim"><div class="ash-dialog" role="dialog" aria-modal="${!this.inline}" aria-labelledby="${this._id}" style="--ash-dialog-width:${Number(this.width) || 480}px" tabindex="-1"><div class="ash-dialog__head"><div class="ash-dialog__titles"><h2 id="${this._id}">${esc(this.heading)}</h2>${this.context ? `<p>${esc(this.context)}</p>` : ''}</div><button type="button" class="ash-dialog__close" data-act="close" aria-label="Close">${icon('close')}</button></div><div class="ash-dialog__body"><slot></slot></div><div class="ash-dialog__foot">${this.note ? `<span class="ash-dialog__note">${esc(this.note)}</span>` : ''}<slot name="footer"></slot></div></div></div>`;
  }
  afterRender() {
    if (this.open && !this.inline) {
      const d = this.shadowRoot.querySelector('.ash-dialog');
      if (d && !this._focused) { this._focused = true; this._returnTo = document.activeElement; d.focus(); }
    }
    if (!this.open && this._focused) {
      this._focused = false;
      if (this._returnTo && this._returnTo.focus) this._returnTo.focus();
    }
  }
  requestClose() { if (this.emit('close')) this.open = false; }
  onAct(a, _el, e) {
    if (a === 'close') this.requestClose();
    if (a === 'scrim' && e.target === this.shadowRoot.querySelector('.ash-scrim')) this.requestClose();
  }
  onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); this.requestClose(); } }
}

export class AshDialogSection extends AshElement {
  static props = { label: [S, ''], aside: [S, ''], asideWarn: [B, false] };
  static hostCss = BLOCK;
  template() {
    return `<section class="ash-dsec"><div class="ash-dsec__label"><span>${esc(this.label)}</span>${this.aside ? `<small${this.asideWarn ? ' class="is-warn"' : ''}>${esc(this.aside)}</small>` : ''}</div><slot></slot></section>`;
  }
}

export class AshOptionList extends AshElement {
  static props = { options: [J, []] };
  static hostCss = BLOCK;
  template() {
    return `<div class="ash-options">${(this.options || []).map((o) => `<button type="button" class="ash-option${o.danger ? ' is-danger' : ''}" data-act="pick" data-value="${esc(o.value)}"><span>${esc(o.label)}</span>${o.description ? `<small>${esc(o.description)}</small>` : ''}</button>`).join('')}</div>`;
  }
  onAct(_a, el) { this.emit('select', { value: el.dataset.value }); }
}
