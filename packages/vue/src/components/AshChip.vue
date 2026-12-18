<script setup lang="ts">
import { AshSvg } from '../internal';
withDefaults(defineProps<{ tone?: 'neutral' | 'done' | 'you' | 'wait' | 'run' | 'warn' | 'failed'; icon?: string }>(), { tone: 'neutral', icon: '' });
</script>
<template><span :class="`ash-chip ash-chip--${tone}`"><AshSvg v-if="icon" :name="icon" /><slot /></span></template>
