export type Status = 'rej' | 'you' | 'wait' | 'run' | 'done' | 'idle';
export type StageId = 'qual' | 'dc' | 'bc' | 'done';
export type Counts = Partial<Record<Status, number>>;
export interface StatusInfo { label: string; short: string; icon: string; tone: string; countTone: string }
export const STATUSES: Status[];
export const STATUS_META: Record<Status, StatusInfo>;
export const STAGE_META: Record<StageId, { name: string; icon: string }>;
export const DOC_STATE_ICON: Record<string, string>;
export const FEED_ICON: Record<string, string>;
export const VERIFY_ICON: Record<'verified' | 'unverified' | 'checking', string>;
export interface StageSummary { id: StageId; name: string; state?: 'done' | 'current' | 'open' | 'idle'; counts?: Counts; time?: string; since?: string }
export interface FilterOption { value: string; label: string; count?: number }
export interface FilterCategory { key: string; label: string; multi?: boolean; searchable?: boolean; anyLabel?: string; options: FilterOption[] }
export type FilterValue = Record<string, string | string[] | undefined>;
export function initials(name?: string | null): string;
export function orderedCounts(counts?: Counts): [Status, number][];
export function chitState(stage: StageSummary): 'done' | 'idle' | 'current' | 'open';
export function visibleChits(stages: StageSummary[]): StageSummary[];
export function stageTabLine(stage: StageSummary): { kind: 'done' | 'idle' | 'open'; items: [Status, number][] };
export function segmentWidths<T extends { value: number }>(segments: T[], max?: number): (T & { pct: number })[];
export function selectionState(rows: any[], selected: any[], rowKey?: string): { all: boolean; some: boolean; count: number };
export function toggleKey<T>(selected: T[], key: T): T[];
export function toggleAll(rows: any[], selected: any[], rowKey?: string): any[];
export function nextSort(currentKey: string | undefined, currentDir: 'asc' | 'desc' | undefined, key: string): { key: string; dir: 'asc' | 'desc' };
export function filterSummary(category: FilterCategory, value: string | string[] | undefined): string;
export function toggleFilter(category: FilterCategory, value: string | string[] | undefined, optionValue: string): string | string[];
export function filterChips(categories: FilterCategory[], value: FilterValue): { key: string; label: string; value: string }[];
export function activeFilterCount(categories: FilterCategory[], value: FilterValue): number;
export function esc(s: unknown): string;
export function cx(...parts: unknown[]): string;
