<script setup lang="ts">
import { computed } from 'vue';
import { segmentWidths } from '@ashvin-ui/core';
const props = withDefaults(defineProps<{ segments: { value: number; tone?: string }[]; max?: number; label?: string }>(), { max: 0, label: '' });
const segs = computed(() => segmentWidths(props.segments, props.max));
</script>
<template>
  <div class="ash-progress" role="img" :aria-label="label"><span v-for="(s, i) in segs" :key="i" :class="`ash-progress__seg ash-progress__seg--${s.tone || 'run'}`" :style="{ width: `${s.pct.toFixed(2)}%` }"></span></div>
</template>
