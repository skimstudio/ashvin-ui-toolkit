<script setup lang="ts">
import { useId } from 'vue';
withDefaults(defineProps<{ text: string; placement?: 'top' | 'bottom' }>(), { placement: 'top' });
const id = useId();
</script>
<template>
  <span :class="['ash-tip', placement === 'bottom' && 'ash-tip--below']" tabindex="0" :aria-describedby="id"><slot /><span :id="id" class="ash-tip__bubble" role="tooltip">{{ text }}</span></span>
</template>
