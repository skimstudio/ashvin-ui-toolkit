<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue';
import { cx } from '../internal';
const props = withDefaults(defineProps<{ message: string; open?: boolean; duration?: number; inline?: boolean }>(), { open: false, duration: 3200, inline: false });
const emit = defineEmits<{ close: []; 'update:open': [open: boolean] }>();
let t: ReturnType<typeof setTimeout> | undefined;
watch(() => [props.open, props.message], () => {
  clearTimeout(t);
  if (props.open && props.duration) t = setTimeout(() => { emit('update:open', false); emit('close'); }, props.duration);
}, { immediate: true });
onBeforeUnmount(() => clearTimeout(t));
</script>
<template><div :class="cx('ash-toast', inline && 'ash-toast--inline', open && 'is-open')" role="status" aria-live="polite">{{ message }}</div></template>
