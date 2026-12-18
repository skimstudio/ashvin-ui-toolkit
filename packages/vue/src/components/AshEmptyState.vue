<script setup lang="ts">
withDefaults(defineProps<{ heading: string; description?: string }>(), { description: '' });
</script>
<template><div class="ash-empty"><b>{{ heading }}</b><p v-if="description">{{ description }}</p><slot /></div></template>
