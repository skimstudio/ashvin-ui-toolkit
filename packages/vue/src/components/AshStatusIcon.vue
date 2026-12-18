<script setup lang="ts">
import { computed } from 'vue';
import { STATUS_META, type Status } from '@ashvin-ui/core';
import { AshSvg, cx } from '../internal';
const props = withDefaults(defineProps<{ status?: Status; size?: 'sm' | 'md' | 'lg'; label?: string }>(), { status: 'idle', size: 'md', label: '' });
const meta = computed(() => STATUS_META[props.status] ?? STATUS_META.idle);
</script>
<template>
  <span :class="cx('ash-status', `ash-status--${status}`, size !== 'md' && `ash-status--${size}`)" role="img" :aria-label="label || meta.label"><AshSvg :name="meta.icon" /></span>
</template>
