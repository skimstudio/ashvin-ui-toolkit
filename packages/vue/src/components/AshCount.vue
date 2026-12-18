<script setup lang="ts">
import { cx } from '../internal';
withDefaults(defineProps<{ value: string | number; tone?: string; solid?: boolean }>(), { tone: 'neutral', solid: false });
</script>
<template><span :class="cx('ash-count', `ash-count--${tone}`, solid && 'ash-count--solid')">{{ value }}</span></template>
