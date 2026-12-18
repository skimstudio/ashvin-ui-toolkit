import * as React from 'react';
import { cx, Svg } from './internal.js';

/* ---------------- Dialog ---------------- */
export interface DialogProps {
  open: boolean; heading: string; context?: string; note?: string; width?: number;
  /** Render in place instead of over the page (for docs and tests). */
  inline?: boolean; footer?: React.ReactNode; children?: React.ReactNode; onClose?: () => void;
}
export function Dialog({ open, heading, context, note, width = 480, inline, footer, children, onClose }: DialogProps) {
  const id = React.useId();
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open || inline) return;
    const returnTo = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => returnTo?.focus?.();
  }, [open, inline]);
  if (!open) return null;
  return (
    <div className={cx('ash-scrim', inline && 'ash-scrim--inline')} onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div ref={ref} className="ash-dialog" role="dialog" aria-modal={!inline} aria-labelledby={id} tabIndex={-1}
        style={{ ['--ash-dialog-width' as string]: `${width}px` }}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); } }}>
        <div className="ash-dialog__head">
          <div className="ash-dialog__titles"><h2 id={id}>{heading}</h2>{context && <p>{context}</p>}</div>
          <button type="button" className="ash-dialog__close" aria-label="Close" onClick={onClose}><Svg name="close" /></button>
        </div>
        <div className="ash-dialog__body">{children}</div>
        <div className="ash-dialog__foot">{note && <span className="ash-dialog__note">{note}</span>}{footer}</div>
      </div>
    </div>
  );
}

/* ---------------- DialogSection ---------------- */
export function DialogSection({ label, aside, asideWarn, children }: { label: string; aside?: string; asideWarn?: boolean; children?: React.ReactNode }) {
  return (
    <section className="ash-dsec">
      <div className="ash-dsec__label"><span>{label}</span>{aside && <small className={asideWarn ? 'is-warn' : undefined}>{aside}</small>}</div>
      {children}
    </section>
  );
}

/* ---------------- OptionList ---------------- */
export interface OptionItem { value: string; label: string; description?: string; danger?: boolean }
export function OptionList({ options, onSelect }: { options: OptionItem[]; onSelect?: (detail: { value: string }) => void }) {
  return (
    <div className="ash-options" role="list">
      {options.map((o) => (
        <button key={o.value} type="button" className={cx('ash-option', o.danger && 'is-danger')} onClick={() => onSelect?.({ value: o.value })}>
          <span>{o.label}</span>{o.description && <small>{o.description}</small>}
        </button>
      ))}
    </div>
  );
}
