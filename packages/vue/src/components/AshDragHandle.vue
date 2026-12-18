<script setup lang="ts">
import { AshSvg } from '../internal';
withDefaults(defineProps<{ label?: string }>(), { label: 'Drag to move this card' });
const emit = defineEmits<{ move: [detail: { direction: 'left' | 'right' | 'up' | 'down' }] }>();
const dirs = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as const;
function onKey(e: KeyboardEvent) {
  const d = dirs[e.key as keyof typeof dirs];
  if (d && e.altKey) { e.preventDefault(); emit('move', { direction: d }); }
}
</script>
<template>
  <button type="button" class="ash-grip" :aria-label="label" :title="`${label}. Alt and the arrow keys move it.`" @keydown="onKey"><AshSvg name="grip" /></button>
</template>
