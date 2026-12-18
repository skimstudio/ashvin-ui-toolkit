<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { AshSvg, AshMenuPanel, usePopover, cx } from '../internal';
interface Option { value: string; label: string; hint?: string | number }
const props = withDefaults(defineProps<{ options: Option[]; modelValue?: string; defaultValue?: string; icon?: string; prefix?: string; heading?: string; label?: string }>(),
  { modelValue: undefined, defaultValue: undefined, icon: '', prefix: '', heading: '', label: '' });
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [detail: { value: string }] }>();
const v = ref(props.modelValue ?? props.defaultValue ?? props.options[0]?.value ?? '');
watch(() => props.modelValue, (x) => { if (x !== undefined) v.value = x; });
const pop = usePopover();
const cur = computed(() => props.options.find((o) => o.value === v.value) ?? props.options[0]);
const active = computed(() => props.defaultValue !== undefined && v.value !== props.defaultValue);
const items = computed(() => [...(props.heading ? [{ heading: props.heading }] : []), ...props.options.map((o) => ({ ...o, selected: o.value === v.value }))]);
function pick(val: string) { pop.set(false); pop.trigger.value?.focus(); v.value = val; emit('update:modelValue', val); emit('change', { value: val }); }
</script>
<template>
  <div :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-menu', pop.open.value && 'is-open')">
    <button :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" :class="cx('ash-ctl', active && 'is-active')" aria-haspopup="menu"
      :aria-expanded="pop.open.value" :aria-label="label ? `${label}: ${cur?.label ?? ''}` : undefined" @click="pop.toggle()">
      <AshSvg v-if="icon" :name="icon" /><span>{{ prefix }}{{ cur?.label }}</span><AshSvg name="chevron-down-sm" cls="ash-ctl__chev" />
    </button>
    <AshMenuPanel v-if="pop.open.value" :items="items" :label="label || heading || 'Options'" @select="pick" />
  </div>
</template>
