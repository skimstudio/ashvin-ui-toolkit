<script setup lang="ts">
import { AshSvg, cx } from '../internal';
withDefaults(defineProps<{ icon: string; label: string; variant?: 'outline' | 'ghost'; size?: 'sm' | 'md'; pressed?: boolean }>(), { variant: 'outline', size: 'md', pressed: false });
</script>
<template>
  <button type="button" :aria-label="label" :title="label" :aria-pressed="pressed || undefined"
    :class="cx('ash-icon-btn', variant === 'ghost' && 'ash-icon-btn--ghost', size === 'sm' && 'ash-icon-btn--sm')"><AshSvg :name="icon" /></button>
</template>
