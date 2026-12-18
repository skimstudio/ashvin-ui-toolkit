<script setup lang="ts">
import { AshSvg } from '../internal';
defineProps<{ chips: { key: string; label: string; value: string }[] }>();
const emit = defineEmits<{ remove: [detail: { key: string }]; clear: [] }>();
</script>
<template>
  <div v-if="chips.length" class="ash-chips">
    <span v-for="c in chips" :key="c.key" class="ash-fchip">{{ c.label }}: {{ c.value }}<button type="button" :aria-label="`Remove ${c.label} filter`" @click="emit('remove', { key: c.key })"><AshSvg name="x" /></button></span>
    <button type="button" class="ash-btn ash-btn--link" @click="emit('clear')">Clear all</button>
  </div>
</template>
