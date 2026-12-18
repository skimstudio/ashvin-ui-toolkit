<script setup lang="ts">
import { FEED_ICON, initials } from '@ashvin-ui/core';
import { AshSvg } from '../internal';
import AshChip from './AshChip.vue';
export interface FeedItem { kind?: string; date?: string; stage?: string; actor?: string; text?: string; sub?: string; chips?: string[]; statusChip?: string; author?: string; comment?: string }
defineProps<{ items: FeedItem[] }>();
</script>
<template>
  <ol class="ash-feed">
    <li v-for="(it, i) in items" :key="i" :class="`ash-feed__item ash-feed__item--${it.kind || 'event'}`">
      <span class="ash-feed__icon" aria-hidden="true"><template v-if="it.kind === 'note'">{{ initials(it.author) }}</template><AshSvg v-else-if="FEED_ICON[it.kind || 'event']" :name="FEED_ICON[it.kind || 'event']" /></span>
      <div>
        <div class="ash-feed__meta">{{ it.date }}<template v-if="it.stage"> · <span class="ash-feed__stage">{{ it.stage }}</span></template></div>
        <p v-if="it.kind !== 'note'" class="ash-feed__text"><template v-if="it.actor"><b>{{ it.actor }}</b> </template>{{ it.text }}<template v-if="it.statusChip"> <AshChip tone="wait">{{ it.statusChip }}</AshChip></template></p>
        <p v-if="it.sub" class="ash-feed__sub">{{ it.sub }}</p>
        <div v-if="it.chips?.length" class="ash-feed__chips"><AshChip v-for="c in it.chips" :key="c" tone="done" icon="check-sm">{{ c }}</AshChip></div>
        <div v-if="it.comment" class="ash-feed__comment"><b>{{ it.author }}</b>{{ it.comment }}</div>
      </div>
    </li>
  </ol>
</template>
