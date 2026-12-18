<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { filterSummary, toggleFilter, activeFilterCount, type FilterCategory, type FilterValue } from '@ashvin-ui/core';
import { AshSvg, usePopover, cx } from '../internal';
const props = withDefaults(defineProps<{ categories: FilterCategory[]; modelValue?: FilterValue; open?: boolean; align?: 'start' | 'end' }>(), { modelValue: () => ({}), open: false, align: 'end' });
const emit = defineEmits<{ 'update:modelValue': [value: FilterValue]; change: [detail: { value: FilterValue }]; openChange: [detail: { open: boolean }]; 'update:open': [open: boolean] }>();
const v = ref<FilterValue>({ ...props.modelValue });
watch(() => props.modelValue, (x) => (v.value = { ...x }), { deep: true });
const pop = usePopover(props.open, (open) => { emit('openChange', { open }); emit('update:open', open); });
watch(() => props.open, (x) => pop.set(x));
const catKey = ref<string | null>(null);
const q = ref('');
const cur = computed(() => props.categories.find((c) => c.key === catKey.value) ?? props.categories[0]);
const n = computed(() => activeFilterCount(props.categories, v.value));
const picked = computed(() => { const x = cur.value ? v.value[cur.value.key] : undefined; return Array.isArray(x) ? x : x ? [x] : []; });
const opts = computed(() => (cur.value ? cur.value.options.filter((o) => !q.value.trim() || o.label.toLowerCase().includes(q.value.trim().toLowerCase())) : []));
function set(next: FilterValue) { v.value = next; emit('update:modelValue', next); emit('change', { value: next }); }
function toggle(val: string) { const c = cur.value!; set({ ...v.value, [c.key]: toggleFilter(c, v.value[c.key], val) }); }
function clearCat() { const next = { ...v.value }; delete next[cur.value!.key]; set(next); }
function pickCat(key: string) { catKey.value = key; q.value = ''; }
</script>
<template>
  <div :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-filters', align === 'start' && 'ash-filters--start')">
    <button :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" :class="cx('ash-ctl', n && 'is-active')" aria-haspopup="dialog" :aria-expanded="pop.open.value" @click="pop.toggle()">
      <AshSvg name="sliders" /><span>Filters</span><span v-if="n" class="ash-count ash-count--run ash-count--solid">{{ n }}</span>
    </button>
    <div v-if="pop.open.value && cur" class="ash-filters__panel" role="dialog" aria-label="Filters">
      <div class="ash-filters__nav">
        <button v-for="c in categories" :key="c.key" type="button" :class="cx('ash-filters__cat', c === cur && 'is-active')" @click="pickCat(c.key)">
          <span>{{ c.label }}</span><small v-if="filterSummary(c, v[c.key])">{{ filterSummary(c, v[c.key]) }}</small>
        </button>
      </div>
      <div class="ash-filters__body">
        <div class="ash-filters__head"><span>{{ cur.label }}</span><small>{{ cur.multi ? 'Pick any' : 'Pick one' }}</small>
          <button v-if="picked.length" type="button" class="ash-btn ash-btn--link" @click="clearCat">Clear</button></div>
        <label v-if="cur.searchable" class="ash-search"><AshSvg name="search" /><input v-model="q" type="search" :placeholder="`Search ${cur.label.toLowerCase()}`" :aria-label="`Search ${cur.label.toLowerCase()}`" /></label>
        <div class="ash-filters__options">
          <button v-for="o in opts" :key="o.value" type="button" class="ash-filters__opt" :aria-pressed="picked.includes(o.value)" @click="toggle(o.value)">
            <span class="ash-filters__tick" aria-hidden="true"></span><span>{{ o.label }}</span><b v-if="o.count != null">{{ o.count }}</b>
          </button>
          <div v-if="!opts.length" class="ash-empty">No matches</div>
        </div>
      </div>
      <div class="ash-filters__foot">
        <button v-if="n" type="button" class="ash-btn ash-btn--link" @click="set({})">Clear all</button><span v-else></span>
        <button type="button" class="ash-btn ash-btn--sm" @click="pop.set(false)">Done</button>
      </div>
    </div>
  </div>
</template>
