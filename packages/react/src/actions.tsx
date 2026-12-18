import * as React from 'react';
import { cx, Svg, MenuPanel, usePopover, type MenuItem, type IconName } from './internal.js';

export type { MenuItem };

/* ---------------- Button ---------------- */
export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'primary' | 'secondary' | 'link' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  type?: 'button' | 'submit' | 'reset';
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, type = 'button', className, children, ...rest }, ref
) {
  return (
    <button ref={ref} type={type} className={cx('ash-btn', variant !== 'primary' && `ash-btn--${variant}`, size !== 'md' && `ash-btn--${size}`, className)} {...rest}>
      {icon && <Svg name={icon} className="ash-btn__icon" />}
      {children}
    </button>
  );
});

/* ---------------- IconButton ---------------- */
export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  label: string;
  variant?: 'outline' | 'ghost';
  size?: 'sm' | 'md';
  pressed?: boolean;
}
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'outline', size = 'md', pressed, className, ...rest }, ref
) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} aria-pressed={pressed || undefined}
      className={cx('ash-icon-btn', variant === 'ghost' && 'ash-icon-btn--ghost', size === 'sm' && 'ash-icon-btn--sm', className)} {...rest}>
      <Svg name={icon} />
    </button>
  );
});

/* ---------------- SplitButton ---------------- */
export interface SplitButtonProps {
  label: string;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md';
  items?: MenuItem[];
  menuLabel?: string;
  onAction?: () => void;
  onSelect?: (detail: { value: string }) => void;
}
export function SplitButton({ label, variant = 'primary', size = 'sm', items = [], menuLabel = 'More actions', onAction, onSelect }: SplitButtonProps) {
  const pop = usePopover();
  const b = cx('ash-btn', variant === 'secondary' && 'ash-btn--secondary', size !== 'md' && `ash-btn--${size}`);
  return (
    <div className={cx('ash-split', variant === 'secondary' && 'ash-split--secondary')}>
      <button type="button" className={b} onClick={onAction}>{label}</button>
      <div className={cx('ash-menu', 'ash-menu--end', pop.isOpen && 'is-open')} ref={pop.ref}>
        <button ref={pop.triggerRef} type="button" className={cx(b, 'ash-split__toggle')} aria-haspopup="menu" aria-expanded={pop.isOpen}
          aria-label={menuLabel} onClick={() => pop.setOpen(!pop.isOpen)}>
          <Svg name="chevron-down-sm" />
        </button>
        {pop.isOpen && <MenuPanel items={items} label={menuLabel} onSelect={(value) => { pop.setOpen(false); pop.triggerRef.current?.focus(); onSelect?.({ value }); }} />}
      </div>
    </div>
  );
}

/* ---------------- Menu ---------------- */
export interface MenuProps {
  items: MenuItem[];
  label?: string;
  triggerIcon?: IconName;
  align?: 'start' | 'end';
  open?: boolean;
  /** Replaces the built-in trigger. Receives the props to spread on your button. */
  trigger?: (props: { onClick: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'menu'; ref: React.Ref<HTMLButtonElement> }) => React.ReactNode;
  onSelect?: (detail: { value: string }) => void;
  onOpenChange?: (detail: { open: boolean }) => void;
}
export function Menu({ items, label = '', triggerIcon = 'dots', align = 'start', open, trigger, onSelect, onOpenChange }: MenuProps) {
  const pop = usePopover(open, onOpenChange);
  const triggerProps = { onClick: () => pop.setOpen(!pop.isOpen), 'aria-expanded': pop.isOpen, 'aria-haspopup': 'menu' as const, ref: pop.triggerRef };
  return (
    <div className={cx('ash-menu', align === 'end' && 'ash-menu--end', pop.isOpen && 'is-open')} ref={pop.ref}>
      <span className="ash-menu__trigger">
        {trigger ? trigger(triggerProps) : label ? (
          <button type="button" className="ash-btn ash-btn--secondary" {...triggerProps}>{label}<Svg name="chevron-down-sm" className="ash-btn__icon" /></button>
        ) : (
          <button type="button" className="ash-icon-btn ash-icon-btn--ghost ash-icon-btn--sm" aria-label="More actions" {...triggerProps}><Svg name={triggerIcon} /></button>
        )}
      </span>
      {pop.isOpen && <MenuPanel items={items} label={label || 'Actions'} onSelect={(value) => { pop.setOpen(false); pop.triggerRef.current?.focus(); onSelect?.({ value }); }} />}
    </div>
  );
}

/* ---------------- CopyButton ---------------- */
export interface CopyButtonProps { value: string; label?: string; onCopy?: (detail: { value: string }) => void }
export function CopyButton({ value, label = 'Copy', onCopy }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); } catch { /* clipboard may be blocked */ }
    setCopied(true);
    onCopy?.({ value });
  };
  return (
    <button type="button" className={cx('ash-copy', copied && 'is-copied')} onClick={copy} aria-label={`${label}: ${value}`} title={copied ? 'Copied' : label}>
      <span className="ash-mono">{value}</span><Svg name={copied ? 'check' : 'copy'} />
    </button>
  );
}

/* ---------------- DragHandle ---------------- */
export interface DragHandleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  onMove?: (detail: { direction: 'left' | 'right' | 'up' | 'down' }) => void;
}
export function DragHandle({ label = 'Drag to move this card', onMove, onKeyDown, className, ...rest }: DragHandleProps) {
  const dirs = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as const;
  return (
    <button type="button" className={cx('ash-grip', className)} aria-label={label} title={`${label}. Alt and the arrow keys move it.`}
      onKeyDown={(e) => {
        const d = dirs[e.key as keyof typeof dirs];
        if (d && e.altKey) { e.preventDefault(); onMove?.({ direction: d }); }
        onKeyDown?.(e);
      }} {...rest}>
      <Svg name="grip" />
    </button>
  );
}
