<script setup lang="ts">
import { ref, watch } from 'vue';
import { cx } from '../internal';
interface Option { value: string; label: string; count?: number | string; tone?: string }
const props = withDefaults(defineProps<{ options: Option[]; modelValue?: string; size?: 'sm' | 'md'; fill?: boolean; label?: string }>(), { modelValue: undefined, size: 'md', fill: false, label: '' });
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [detail: { value: string }] }>();
const v = ref(props.modelValue ?? props.options[0]?.value ?? '');
watch(() => props.modelValue, (x) => { if (x !== undefined) v.value = x; });
function pick(value: string) { v.value = value; emit('update:modelValue', value); emit('change', { value }); }
</script>
<template>
  <div :class="cx('ash-seg', size === 'sm' && 'ash-seg--sm', fill && 'ash-seg--fill')" role="group" :aria-label="label || undefined">
    <button v-for="o in options" :key="o.value" type="button" class="ash-seg__item" :aria-pressed="o.value === v" @click="pick(o.value)">
      {{ o.label }}<template v-if="o.count != null"> <span :class="`ash-count ash-count--${o.tone || 'neutral'}`">{{ o.count }}</span></template>
    </button>
  </div>
</template>
