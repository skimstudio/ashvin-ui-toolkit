/* Base class and string helpers for the Ashvin UI Toolkit web components.
   Each component declares its props once; they work as attributes (kebab-case, JSON for
   arrays and objects) and as properties. Components render into a shadow root that adopts
   the shared component stylesheet, and announce changes with ash-* CustomEvents. */
import { ICONS } from '@ashvin-ui/icons';
import { esc, initials, STATUS_META, STAGE_META } from '@ashvin-ui/core';
import { componentCss } from './styles.js';

let sheet = null;
function sharedSheet() {
  if (sheet !== null) return sheet;
  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(componentCss);
  } catch {
    sheet = false; // older browsers: fall back to a <style> tag per component
  }
  return sheet;
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

function parse(type, raw, fallback) {
  if (type === 'boolean') return raw !== null && raw !== 'false';
  if (raw === null) return clone(fallback);
  if (type === 'number') { const n = Number(raw); return Number.isFinite(n) ? n : fallback; }
  if (type === 'json') { try { return JSON.parse(raw); } catch { return clone(fallback); } }
  return raw;
}
const clone = (v) => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);

export class AshElement extends HTMLElement {
  /** { propName: [type, default] } with type 'string' | 'boolean' | 'number' | 'json'. */
  static props = {};
  /** Extra CSS for this component, such as :host { display: block }. */
  static hostCss = '';

  static get observedAttributes() {
    return Object.keys(this.props).map(kebab);
  }

  static define(tag) {
    for (const [name, [type]] of Object.entries(this.props)) {
      if (Object.getOwnPropertyDescriptor(this.prototype, name)) continue;
      const attr = kebab(name);
      Object.defineProperty(this.prototype, name, {
        configurable: true,
        get() { return this._p[name]; },
        set(v) {
          this._p[name] = v;
          if (type === 'boolean' && !this._reflecting) {
            this._reflecting = true;
            this.toggleAttribute(attr, !!v);
            this._reflecting = false;
          }
          this.propChanged(name);
        }
      });
    }
    if (!customElements.get(tag)) customElements.define(tag, this);
  }

  constructor() {
    super();
    this._p = {};
    for (const [name, [type, def]] of Object.entries(this.constructor.props)) {
      this._p[name] = type === 'boolean' ? !!def : clone(def);
    }
    // Upgrade properties set before the element was defined.
    for (const name of Object.keys(this.constructor.props)) {
      if (Object.prototype.hasOwnProperty.call(this, name)) {
        const v = this[name];
        delete this[name];
        this._p[name] = v;
      }
    }
    this._openMenu = null;
    this.attachShadow({ mode: 'open', delegatesFocus: !!this.constructor.delegatesFocus });
    const s = sharedSheet();
    if (s) this.shadowRoot.adoptedStyleSheets = [s];
    this._onDocPointer = (e) => {
      if (this._openMenu === null) return;
      const path = e.composedPath();
      const panel = this.shadowRoot.querySelector('[data-menu-root="' + this._openMenu + '"]');
      if (panel && path.includes(panel)) return;
      this.closeMenu();
    };
    this._onDocKey = (e) => {
      if (e.key === 'Escape' && this._openMenu !== null) {
        const id = this._openMenu;
        this.closeMenu();
        const t = this.shadowRoot.querySelector('[data-menu-toggle="' + id + '"]');
        if (t) t.focus();
      }
    };
    this.shadowRoot.addEventListener('click', (e) => this._click(e));
    this.shadowRoot.addEventListener('keydown', (e) => this._keydown(e));
    this.shadowRoot.addEventListener('input', (e) => this.onInput && this.onInput(e));
    this.shadowRoot.addEventListener('change', (e) => this.onChange && this.onChange(e));
  }

  connectedCallback() {
    this._connected = true;
    this.render();
  }

  disconnectedCallback() {
    this._connected = false;
    document.removeEventListener('pointerdown', this._onDocPointer, true);
    document.removeEventListener('keydown', this._onDocKey);
  }

  attributeChangedCallback(attr, _old, raw) {
    if (this._reflecting) return;
    const name = attr.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const [type, def] = this.constructor.props[name];
    this._p[name] = parse(type, raw, def);
    this.propChanged(name);
  }

  /** Called when a prop changes. Override to update in place instead of re-rendering. */
  propChanged() {
    this.requestRender();
  }

  requestRender() {
    if (!this._connected || this._queued) return;
    this._queued = true;
    queueMicrotask(() => { this._queued = false; this.render(); });
  }

  render() {
    if (!this._connected) return;
    // Display lives here, not in the shared sheet: adopted sheets win over <style> on ties.
    const host = `<style>${this.constructor.hostCss || ':host{display:inline-block}'}</style>`;
    const fallback = sharedSheet() ? '' : `<style>${componentCss}</style>`;
    this.shadowRoot.innerHTML = fallback + host + this.template();
    if (this.afterRender) this.afterRender();
  }

  template() { return ''; }

  emit(name, detail = {}) {
    return this.dispatchEvent(new CustomEvent('ash-' + name, { detail, bubbles: true, composed: true, cancelable: true }));
  }

  /* ----- menus: any element with data-menu-toggle="id" opens the panel inside data-menu-root="id" ----- */
  openMenu(id) {
    this._openMenu = id;
    if (this.menuChanged) this.menuChanged(id, true); // before render, so state that mirrors `open` is current
    this.render();
    document.addEventListener('pointerdown', this._onDocPointer, true);
    document.addEventListener('keydown', this._onDocKey);
    const first = this.shadowRoot.querySelector('[data-menu-root="' + id + '"] [data-menu-item]');
    if (first) first.focus();
  }
  closeMenu() {
    if (this._openMenu === null) return;
    const id = this._openMenu;
    this._openMenu = null;
    document.removeEventListener('pointerdown', this._onDocPointer, true);
    document.removeEventListener('keydown', this._onDocKey);
    if (this.menuChanged) this.menuChanged(id, false);
    this.render();
  }
  isOpen(id) { return this._openMenu === id; }

  /** First element in the event path that matches sel and belongs to this component's own shadow root
      (events from nested ash-* elements cross our root too, and their internals must not count). */
  _find(e, sel) {
    for (const n of e.composedPath()) {
      if (n === this.shadowRoot) return null;
      if (n.nodeType === 1 && n.getRootNode() === this.shadowRoot && n.matches(sel)) return n;
    }
    return null;
  }

  _click(e) {
    const toggle = this._find(e, '[data-menu-toggle]');
    if (toggle) {
      const id = toggle.dataset.menuToggle;
      if (this._openMenu === id) this.closeMenu(); else this.openMenu(id);
      return;
    }
    const item = this._find(e, '[data-menu-item]');
    if (item) {
      const root = item.closest('[data-menu-root]');
      const id = root ? root.dataset.menuRoot : null;
      const value = item.dataset.menuItem;
      this.closeMenu();
      if (this.onMenuSelect) this.onMenuSelect(id, value);
      const t = this.shadowRoot.querySelector('[data-menu-toggle="' + id + '"]');
      if (t) t.focus();
      return;
    }
    const act = this._find(e, '[data-act]');
    if (act && this.onAct) this.onAct(act.dataset.act, act, e);
  }

  _keydown(e) {
    const item = e.target.closest && e.target.closest('[data-menu-item]');
    if (item && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const all = [...item.closest('[data-menu-root]').querySelectorAll('[data-menu-item]')];
      const i = all.indexOf(item);
      const next = all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length];
      if (next) next.focus();
    }
    if (this.onKey) this.onKey(e);
  }
}

/* ---------- string helpers shared by the components ---------- */
export { esc };

export function icon(name, cls = '') {
  const svg = ICONS[name];
  if (!svg) return '';
  return cls ? `<span class="${cls}" aria-hidden="true">${svg}</span>` : svg.replace('<svg', '<svg aria-hidden="true"');
}

export function chip(label, tone = 'neutral', iconName = '') {
  return `<span class="ash-chip ash-chip--${esc(tone)}">${iconName ? icon(iconName) : ''}${esc(label)}</span>`;
}

export function count(value, tone = 'neutral', solid = false) {
  return `<span class="ash-count ash-count--${esc(tone)}${solid ? ' ash-count--solid' : ''}">${esc(value)}</span>`;
}

export function statusIcon(status, size = 'md', label) {
  const meta = STATUS_META[status] || STATUS_META.idle;
  const sz = size === 'md' ? '' : ` ash-status--${size}`;
  return `<span class="ash-status ash-status--${esc(status)}${sz}" role="img" aria-label="${esc(label || meta.label)}">${icon(meta.icon)}</span>`;
}

export function stageIcon(stage, boxed = false) {
  const meta = STAGE_META[stage] || STAGE_META.qual;
  return `<span class="ash-stage-icon${boxed ? ' ash-stage-icon--boxed' : ''}" title="${esc(meta.name)}">${icon(meta.icon)}</span>`;
}

export function avatar(name, variant = 'person', size = 'sm') {
  const cls = ['ash-avatar'];
  if (size === 'md') cls.push('ash-avatar--md');
  if (variant !== 'person') cls.push('ash-avatar--' + variant);
  const label = variant === 'unassigned' ? 'Unassigned' : name;
  const text = variant === 'unassigned' ? '' : initials(name);
  return `<span class="${cls.join(' ')}" role="img" aria-label="${esc(label)}" title="${esc(label)}">${esc(text)}</span>`;
}

export function timeInStage(value, since) {
  const tip = since ? `In this stage ${value}, since ${since}` : `In this stage ${value}`;
  return `<span class="ash-time" title="${esc(tip)}">${icon('clock')}<span>${esc(value)}</span></span>`;
}

/** Menu items: { label, value, hint?, selected?, danger?, heading?, separator? } */
export function menuPanel(id, items, align = 'start', open = false, labelledBy = '') {
  const body = (items || []).map((it) => {
    if (it.separator) return '<hr class="ash-menu__sep">';
    if (it.heading) return `<div class="ash-menu__heading" role="presentation">${esc(it.heading)}</div>`;
    const cls = ['ash-menu__item'];
    if (it.selected) cls.push('is-selected');
    if (it.danger) cls.push('is-danger');
    return `<button type="button" role="menuitem" class="${cls.join(' ')}" data-menu-item="${esc(it.value)}"${it.selected ? ' aria-current="true"' : ''}><span class="ash-menu__label">${esc(it.label)}</span>${it.hint != null && it.hint !== '' ? `<span class="ash-menu__hint">${esc(it.hint)}</span>` : ''}</button>`;
  }).join('');
  return `<div class="ash-menu__panel" role="menu"${labelledBy ? ` aria-label="${esc(labelledBy)}"` : ''}>${body}</div>`;
}

export function menuWrap(id, open, align, triggerHtml, items, label = '') {
  const cls = ['ash-menu'];
  if (open) cls.push('is-open');
  if (align === 'end') cls.push('ash-menu--end');
  return `<div class="${cls.join(' ')}" data-menu-root="${esc(id)}">${triggerHtml}${open ? menuPanel(id, items, align, true, label) : ''}</div>`;
}

export function attrJson(v) {
  return esc(JSON.stringify(v == null ? null : v));
}
