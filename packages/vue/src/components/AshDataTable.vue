<script setup lang="ts" generic="Row extends Record<string, any>">
import { computed, ref, watch, onMounted } from 'vue';
import { selectionState, toggleKey, toggleAll, nextSort } from '@ashvin-ui/core';
import { cx } from '../internal';
interface Column { key: string; label: string; sortable?: boolean; width?: string; align?: 'start' | 'end'; sticky?: boolean; mono?: boolean }
const props = withDefaults(defineProps<{ columns: Column[]; rows: Row[]; rowKey?: string; sortKey?: string; sortDir?: 'asc' | 'desc'; selectable?: boolean; selected?: unknown[]; clickableRows?: boolean; emptyText?: string; label?: string }>(),
  { rowKey: 'id', sortKey: '', sortDir: 'asc', selectable: false, selected: () => [], clickableRows: false, emptyText: 'No rows match.', label: '' });
const emit = defineEmits<{ sort: [detail: { key: string; dir: 'asc' | 'desc' }]; selectionChange: [detail: { selected: unknown[] }]; 'update:selected': [selected: unknown[]]; rowClick: [detail: { row: Row }] }>();
const st = computed(() => selectionState(props.rows, props.selected, props.rowKey));
const all = ref<HTMLInputElement | null>(null);
const syncAll = () => { if (all.value) all.value.indeterminate = st.value.some; };
onMounted(syncAll);
watch(st, syncAll);
function select(next: unknown[]) { emit('update:selected', next); emit('selectionChange', { selected: next }); }
function rowClick(e: MouseEvent, row: Row) { if (props.clickableRows && !(e.target as HTMLElement).closest('button, a, input, label')) emit('rowClick', { row }); }
function sortAria(c: Column) { return c.sortable ? (props.sortKey === c.key ? (props.sortDir === 'desc' ? 'descending' : 'ascending') : 'none') : undefined; }
</script>
<template>
  <div class="ash-table-wrap">
    <table class="ash-table" :aria-label="label || undefined">
      <thead>
        <tr>
          <th v-if="selectable" class="ash-table__sel"><input ref="all" type="checkbox" class="ash-check__box" aria-label="Select all rows" :checked="st.all" @change="select(toggleAll(rows, selected, rowKey))" /></th>
          <th v-for="c in columns" :key="c.key" scope="col" :style="c.width ? { width: c.width } : undefined"
            :class="cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky') || undefined" :aria-sort="sortAria(c)">
            <button v-if="c.sortable" type="button" :class="cx('ash-table__sort', sortKey === c.key && `is-${sortDir}`)" @click="emit('sort', nextSort(sortKey, sortDir, c.key))">{{ c.label }}</button>
            <template v-else>{{ c.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!rows.length" class="ash-table__empty"><td :colspan="columns.length + (selectable ? 1 : 0)">{{ emptyText }}</td></tr>
        <tr v-for="r in rows" :key="String(r[rowKey])" :class="cx(selected.includes(r[rowKey]) && 'is-selected', clickableRows && 'is-clickable') || undefined" @click="rowClick($event, r)">
          <td v-if="selectable" class="ash-table__sel"><input type="checkbox" class="ash-check__box" :aria-label="`Select row ${r[rowKey]}`" :checked="selected.includes(r[rowKey])" @change="select(toggleKey(selected, r[rowKey]))" /></td>
          <td v-for="c in columns" :key="c.key" :class="cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky', c.mono && 'ash-mono') || undefined">
            <slot :name="`cell-${c.key}`" :row="r" :value="r[c.key]">{{ r[c.key] ?? '' }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
