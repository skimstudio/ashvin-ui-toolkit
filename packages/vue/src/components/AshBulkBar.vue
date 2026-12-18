<script setup lang="ts">
withDefaults(defineProps<{ count: number; noun?: string }>(), { noun: 'selected' });
const emit = defineEmits<{ clear: [] }>();
</script>
<template>
  <div class="ash-bulk" role="toolbar" aria-label="Bulk actions">
    <span class="ash-bulk__count" aria-live="polite">{{ count }} {{ noun }}</span>
    <slot />
    <div class="ash-bulk__end"><button type="button" class="ash-btn ash-btn--link" @click="emit('clear')">Clear selection</button></div>
  </div>
</template>
