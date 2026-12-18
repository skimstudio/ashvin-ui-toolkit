<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import { AshSvg, cx } from '../internal';
const props = withDefaults(defineProps<{ value: string; label?: string }>(), { label: 'Copy' });
const emit = defineEmits<{ copy: [detail: { value: string }] }>();
const copied = ref(false);
let t: ReturnType<typeof setTimeout> | undefined;
async function copy() {
  try { await navigator.clipboard.writeText(props.value); } catch { /* clipboard may be blocked */ }
  copied.value = true;
  emit('copy', { value: props.value });
  clearTimeout(t);
  t = setTimeout(() => (copied.value = false), 1500);
}
onBeforeUnmount(() => clearTimeout(t));
</script>
<template>
  <button type="button" :class="cx('ash-copy', copied && 'is-copied')" :aria-label="`${label}: ${value}`" :title="copied ? 'Copied' : label" @click="copy">
    <span class="ash-mono">{{ value }}</span><AshSvg :name="copied ? 'check' : 'copy'" />
  </button>
</template>
