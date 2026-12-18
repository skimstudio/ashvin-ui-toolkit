<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'neutral' | 'urgent' | 'reminder' }>(), { tone: 'neutral' });
</script>
<template><span :class="`ash-tag ash-tag--${tone}`"><slot /></span></template>
