<script setup lang="ts">
withDefaults(defineProps<{ items: { label: string; value: string | number; mono?: boolean }[]; variant?: 'grid' | 'inline'; columns?: number }>(), { variant: 'grid', columns: 2 });
</script>
<template>
  <dl :class="['ash-kv', variant === 'inline' && 'ash-kv--inline']" :style="{ '--ash-kv-cols': columns }">
    <div v-for="(it, i) in items" :key="i" class="ash-kv__item"><dt>{{ it.label }}</dt><dd :class="it.mono ? 'ash-mono' : undefined">{{ it.value }}</dd></div>
  </dl>
</template>
