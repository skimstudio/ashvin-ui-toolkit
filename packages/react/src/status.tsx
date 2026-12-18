import * as React from 'react';
import { VERIFY_ICON, segmentWidths, type Status, type StageId } from '@ashvin-ui/core';
import { cx, Svg, statusIconEl, stageIconEl, avatarEl, countEl, chipEl, timeEl, type IconName } from './internal.js';

export interface ChipProps { tone?: 'neutral' | 'done' | 'you' | 'wait' | 'run' | 'warn' | 'failed'; icon?: IconName; children?: React.ReactNode }
export function Chip({ tone = 'neutral', icon, children }: ChipProps) { return chipEl(children, tone, icon); }

export interface CountProps { value: React.ReactNode; tone?: 'neutral' | 'bad' | 'you' | 'wait' | 'run' | 'done' | 'rej'; solid?: boolean }
export function Count({ value, tone = 'neutral', solid }: CountProps) { return countEl(value, tone, solid); }

export interface TagProps { tone?: 'neutral' | 'urgent' | 'reminder'; children?: React.ReactNode }
export function Tag({ tone = 'neutral', children }: TagProps) { return <span className={cx('ash-tag', `ash-tag--${tone}`)}>{children}</span>; }

export interface StatusIconProps { status?: Status; size?: 'sm' | 'md' | 'lg'; label?: string }
export function StatusIcon({ status = 'idle', size = 'md', label }: StatusIconProps) { return statusIconEl(status, size, label); }

export interface StageIconProps { stage: StageId; boxed?: boolean }
export function StageIcon({ stage, boxed }: StageIconProps) { return stageIconEl(stage, boxed); }

export interface IconProps { name: IconName; size?: number; label?: string }
export function Icon({ name, size = 16, label }: IconProps) {
  return (
    <span className="ash-icon" style={{ ['--ash-icon-size' as string]: `${size}px` }} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <Svg name={name} />
    </span>
  );
}

export interface AvatarProps { name?: string; variant?: 'person' | 'unassigned' | 'ashvin'; size?: 'sm' | 'md' }
export function Avatar({ name = '', variant = 'person', size = 'sm' }: AvatarProps) { return avatarEl(name, variant, size); }

export interface ActivityDotProps { label?: string; hang?: boolean }
export function ActivityDot({ label = 'New activity', hang }: ActivityDotProps) {
  return <span className={cx('ash-dot', hang && 'ash-dot--hang')} role="img" aria-label={label} title={label} />;
}

export interface TooltipProps { text: string; placement?: 'top' | 'bottom'; children: React.ReactNode }
export function Tooltip({ text, placement = 'top', children }: TooltipProps) {
  const id = React.useId();
  return (
    <span className={cx('ash-tip', placement === 'bottom' && 'ash-tip--below')} tabIndex={0} aria-describedby={id}>
      {children}
      <span className="ash-tip__bubble" id={id} role="tooltip">{text}</span>
    </span>
  );
}

const VERIFY_WORDS = { verified: 'Verified', unverified: 'Not verified', checking: 'Checking' } as const;
export interface VerifyCheckProps { status?: keyof typeof VERIFY_WORDS; label: string }
export function VerifyCheck({ status = 'verified', label }: VerifyCheckProps) {
  return (
    <span className={cx('ash-verify', `ash-verify--${status}`)} title={VERIFY_WORDS[status]}>
      <Svg name={VERIFY_ICON[status]} /><span>{label}</span><span className="ash-sr">, {VERIFY_WORDS[status]}</span>
    </span>
  );
}

export interface ProgressSegment { value: number; tone?: 'you' | 'wait' | 'done' | 'run' | 'neutral' }
export interface ProgressBarProps { segments: ProgressSegment[]; max?: number; label?: string }
export function ProgressBar({ segments, max, label }: ProgressBarProps) {
  return (
    <div className="ash-progress" role="img" aria-label={label}>
      {segmentWidths(segments, max).map((s, i) => <span key={i} className={cx('ash-progress__seg', `ash-progress__seg--${s.tone || 'run'}`)} style={{ width: `${s.pct.toFixed(2)}%` }} />)}
    </div>
  );
}

export interface ToastProps { message: string; open?: boolean; duration?: number; inline?: boolean; onClose?: () => void }
export function Toast({ message, open = false, duration = 3200, inline, onClose }: ToastProps) {
  React.useEffect(() => {
    if (!open || !duration) return;
    const t = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(t);
  }, [open, duration, message, onClose]);
  return <div className={cx('ash-toast', inline && 'ash-toast--inline', open && 'is-open')} role="status" aria-live="polite">{message}</div>;
}

export interface EmptyStateProps { heading: string; description?: string; children?: React.ReactNode }
export function EmptyState({ heading, description, children }: EmptyStateProps) {
  return <div className="ash-empty"><b>{heading}</b>{description && <p>{description}</p>}{children}</div>;
}

