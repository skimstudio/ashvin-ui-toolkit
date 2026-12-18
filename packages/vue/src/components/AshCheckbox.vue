<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
const props = withDefaults(defineProps<{ checked?: boolean; indeterminate?: boolean; label?: string; ariaLabel?: string; disabled?: boolean }>(),
  { checked: false, indeterminate: false, label: '', ariaLabel: '', disabled: false });
const emit = defineEmits<{ 'update:checked': [checked: boolean]; change: [detail: { checked: boolean }] }>();
const box = ref<HTMLInputElement | null>(null);
const c = ref(props.checked);
watch(() => props.checked, (v) => (c.value = v));
onMounted(() => { if (box.value) box.value.indeterminate = props.indeterminate; });
watch(() => props.indeterminate, (v) => { if (box.value) box.value.indeterminate = v; });
function onChange(e: Event) { c.value = (e.target as HTMLInputElement).checked; emit('update:checked', c.value); emit('change', { checked: c.value }); }
</script>
<template>
  <label class="ash-check">
    <input ref="box" type="checkbox" class="ash-check__box" :checked="c" :disabled="disabled" :aria-label="!label && ariaLabel ? ariaLabel : undefined" @change="onChange" />
    <span v-if="label">{{ label }}</span>
  </label>
</template>
