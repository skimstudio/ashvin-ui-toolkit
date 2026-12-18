<script setup lang="ts">
import { DOC_STATE_ICON } from '@ashvin-ui/core';
import { AshSvg } from '../internal';
defineProps<{ items: { icon?: string; title: string; meta?: string; state?: 'done' | 'missing' | '' }[] }>();
const emit = defineEmits<{ open: [detail: { index: number }] }>();
const words: Record<string, string> = { done: 'Received', missing: 'Missing' };
</script>
<template>
  <ul class="ash-docs">
    <li v-for="(d, i) in items" :key="i">
      <button type="button" class="ash-doc" @click="emit('open', { index: i })">
        <span class="ash-doc__icon" aria-hidden="true"><AshSvg :name="d.icon || 'document'" /></span>
        <span class="ash-doc__text"><b>{{ d.title }}</b><small>{{ d.meta }}</small></span>
        <span v-if="d.state" :class="`ash-doc__state ash-doc__state--${d.state}`" :title="words[d.state]"><AshSvg :name="DOC_STATE_ICON[d.state]" /><span class="ash-sr">{{ words[d.state] }}</span></span>
      </button>
    </li>
  </ul>
</template>
