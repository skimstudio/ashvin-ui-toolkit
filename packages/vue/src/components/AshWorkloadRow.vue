<script setup lang="ts">
import { computed } from 'vue';
import { segmentWidths } from '@ashvin-ui/core';
import AshAvatar from './AshAvatar.vue';
const props = withDefaults(defineProps<{ name: string; attention?: number; waiting?: number; max?: number; selected?: boolean; unassigned?: boolean }>(), { attention: 0, waiting: 0, max: 0, selected: false, unassigned: false });
const caption = computed(() => [props.attention ? `${props.attention} need${props.attention === 1 ? 's' : ''} attention` : '', props.waiting ? `${props.waiting} waiting` : ''].filter(Boolean).join(' · ') || 'Nothing open');
const segs = computed(() => segmentWidths([{ value: props.attention, tone: 'you' }, { value: props.waiting, tone: 'wait' }], props.max || props.attention + props.waiting));
</script>
<template>
  <button type="button" class="ash-workload" :aria-pressed="selected">
    <span class="ash-workload__head"><AshAvatar :name="name" :variant="unassigned ? 'unassigned' : 'person'" /><span>{{ name }}</span><b>{{ attention + waiting }}</b></span>
    <span class="ash-progress" aria-hidden="true"><span v-for="s in segs" :key="s.tone" :class="`ash-progress__seg ash-progress__seg--${s.tone}`" :style="{ width: `${s.pct.toFixed(2)}%` }"></span></span>
    <span class="ash-workload__caption">{{ caption }}</span>
  </button>
</template>
