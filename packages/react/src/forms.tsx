import * as React from 'react';
import { cx, Svg, MenuPanel, usePopover, useControllable, countEl, type IconName } from './internal.js';

/* ---------------- SearchField ---------------- */
export interface SearchFieldProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  grow?: boolean;
  onInput?: (detail: { value: string }) => void;
}
export function SearchField({ value, defaultValue = '', placeholder = 'Search', label = 'Search', grow, onInput }: SearchFieldProps) {
  const [v, setV] = useControllable(value, defaultValue);
  return (
    <label className={cx('ash-search', grow && 'ash-search--grow')}>
      <Svg name="search" />
      <input type="search" value={v} placeholder={placeholder} aria-label={label}
        onChange={(e) => { setV(e.target.value); onInput?.({ value: e.target.value }); }} />
    </label>
  );
}

/* ---------------- Dropdown ---------------- */
export interface DropdownOption { value: string; label: string; hint?: string | number }
export interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  defaultValue?: string;
  icon?: IconName;
  prefix?: string;
  heading?: string;
  label?: string;
  onChange?: (detail: { value: string }) => void;
}
export function Dropdown({ options, value, defaultValue, icon, prefix = '', heading, label, onChange }: DropdownProps) {
  const [v, setV] = useControllable(value, defaultValue ?? options[0]?.value ?? '');
  const pop = usePopover();
  const cur = options.find((o) => o.value === v) ?? options[0];
  const active = defaultValue !== undefined && v !== defaultValue;
  const items = [...(heading ? [{ heading }] : []), ...options.map((o) => ({ ...o, selected: o.value === v }))];
  return (
    <div className={cx('ash-menu', pop.isOpen && 'is-open')} ref={pop.ref}>
      <button ref={pop.triggerRef} type="button" className={cx('ash-ctl', active && 'is-active')} aria-haspopup="menu" aria-expanded={pop.isOpen}
        aria-label={label ? `${label}: ${cur?.label ?? ''}` : undefined} onClick={() => pop.setOpen(!pop.isOpen)}>
        {icon && <Svg name={icon} />}<span>{prefix}{cur?.label}</span><Svg name="chevron-down-sm" className="ash-ctl__chev" />
      </button>
      {pop.isOpen && <MenuPanel items={items} label={label || heading || 'Options'} onSelect={(val) => { pop.setOpen(false); pop.triggerRef.current?.focus(); setV(val); onChange?.({ value: val }); }} />}
    </div>
  );
}

/* ---------------- Field ---------------- */
export interface FieldProps { label: string; hint?: string; error?: string; optional?: boolean; children: React.ReactElement }
export function Field({ label, hint, error, optional, children }: FieldProps) {
  const id = React.useId();
  const noteId = `${id}-note`;
  const child = React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    id: (children.props as { id?: string }).id ?? id,
    'aria-describedby': hint || error ? noteId : undefined
  });
  return (
    <div className="ash-field">
      <label className="ash-field__label" htmlFor={(children.props as { id?: string }).id ?? id}>{label}{optional && <> <small>(optional)</small></>}</label>
      {child}
      {error ? <span className="ash-field__error" id={noteId} role="alert">{error}</span> : hint ? <span className="ash-field__hint" id={noteId}>{hint}</span> : null}
    </div>
  );
}

/* ---------------- Input / Textarea / Select ---------------- */
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onInput'> {
  mono?: boolean;
  invalid?: boolean;
  label?: string;
  onInput?: (detail: { value: string }) => void;
  onChange?: (detail: { value: string }) => void;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { mono, invalid, label, type = 'text', className, onInput, onChange, value, defaultValue, ...rest }, ref
) {
  return (
    <input ref={ref} type={type} className={cx('ash-input', mono && 'ash-input--mono', invalid && 'is-invalid', className)}
      aria-label={label} aria-invalid={invalid || undefined}
      {...(value !== undefined ? { value } : { defaultValue })}
      onChange={(e) => onInput?.({ value: e.target.value })}
      onBlur={(e) => onChange?.({ value: e.target.value })} {...rest} />
  );
});

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'onInput'> {
  label?: string;
  onInput?: (detail: { value: string }) => void;
}
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, rows = 3, className, onInput, ...rest }, ref
) {
  return <textarea ref={ref} rows={rows} className={cx('ash-input', 'ash-textarea', className)} aria-label={label} onChange={(e) => onInput?.({ value: e.target.value })} {...rest} />;
});

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: { value: string; label: string }[];
  label?: string;
  onChange?: (detail: { value: string }) => void;
}
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, label, className, onChange, ...rest }, ref
) {
  return (
    <select ref={ref} className={cx('ash-input', 'ash-select', className)} aria-label={label} onChange={(e) => onChange?.({ value: e.target.value })} {...rest}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
});

/* ---------------- Checkbox ---------------- */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  label?: React.ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  id?: string;
  onChange?: (detail: { checked: boolean }) => void;
}
export function Checkbox({ checked, defaultChecked = false, indeterminate, label, ariaLabel, disabled, id, onChange }: CheckboxProps) {
  const [c, setC] = useControllable(checked, defaultChecked);
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className="ash-check">
      <input ref={ref} id={id} type="checkbox" className="ash-check__box" checked={c} disabled={disabled} aria-label={label ? undefined : ariaLabel}
        onChange={(e) => { setC(e.target.checked); onChange?.({ checked: e.target.checked }); }} />
      {label && <span>{label}</span>}
    </label>
  );
}

/* ---------------- SegmentedControl ---------------- */
export interface SegmentOption { value: string; label: string; count?: number | string; tone?: string }
export interface SegmentedControlProps {
  options: SegmentOption[];
  value?: string;
  defaultValue?: string;
  size?: 'sm' | 'md';
  fill?: boolean;
  label?: string;
  onChange?: (detail: { value: string }) => void;
}
export function SegmentedControl({ options, value, defaultValue, size = 'md', fill, label, onChange }: SegmentedControlProps) {
  const [v, setV] = useControllable(value, defaultValue ?? options[0]?.value ?? '');
  return (
    <div className={cx('ash-seg', size === 'sm' && 'ash-seg--sm', fill && 'ash-seg--fill')} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="ash-seg__item" aria-pressed={o.value === v}
          onClick={() => { setV(o.value); onChange?.({ value: o.value }); }}>
          {o.label}{o.count != null && <> {countEl(o.count, o.tone || 'neutral')}</>}
        </button>
      ))}
    </div>
  );
}

/* ---------------- CommentBox ---------------- */
export interface CommentBoxProps { placeholder?: string; onSubmit?: (detail: { value: string }) => void }
export function CommentBox({ placeholder = 'Add a comment', onSubmit }: CommentBoxProps) {
  const [v, setV] = React.useState('');
  return (
    <form className="ash-comment" onSubmit={(e) => { e.preventDefault(); const value = v.trim(); if (!value) return; onSubmit?.({ value }); setV(''); }}>
      <input type="text" value={v} placeholder={placeholder} aria-label={placeholder} onChange={(e) => setV(e.target.value)} />
      <button type="submit" className="ash-comment__send" aria-label="Send comment" disabled={!v.trim()}><Svg name="arrow-up" /></button>
    </form>
  );
}
