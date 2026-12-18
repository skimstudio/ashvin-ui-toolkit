<script setup lang="ts">
import { AshSvg } from '../internal';
withDefaults(defineProps<{ name: string; size?: number; label?: string }>(), { size: 16, label: '' });
</script>
<template>
  <span class="ash-icon" :style="{ '--ash-icon-size': `${size}px` }" :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'"><AshSvg :name="name" /></span>
</template>
