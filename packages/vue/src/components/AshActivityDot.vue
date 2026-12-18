<script setup lang="ts">
withDefaults(defineProps<{ label?: string; hang?: boolean }>(), { label: 'New activity', hang: false });
</script>
<template><span :class="['ash-dot', hang && 'ash-dot--hang']" role="img" :aria-label="label" :title="label"></span></template>
