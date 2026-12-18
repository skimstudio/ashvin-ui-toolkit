<script setup lang="ts">
import { computed } from 'vue';
import { initials } from '@ashvin-ui/core';
import { cx } from '../internal';
const props = withDefaults(defineProps<{ name?: string; variant?: 'person' | 'unassigned' | 'ashvin'; size?: 'sm' | 'md' }>(), { name: '', variant: 'person', size: 'sm' });
const label = computed(() => (props.variant === 'unassigned' ? 'Unassigned' : props.name));
</script>
<template>
  <span :class="cx('ash-avatar', size === 'md' && 'ash-avatar--md', variant !== 'person' && `ash-avatar--${variant}`)" role="img" :aria-label="label" :title="label">{{ variant === 'unassigned' ? '' : initials(name) }}</span>
</template>
