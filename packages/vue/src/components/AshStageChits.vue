<script setup lang="ts">
import { computed } from 'vue';
import { STATUS_META, STAGE_META, orderedCounts, visibleChits, type StageSummary, type Status } from '@ashvin-ui/core';
import { AshSvg, cx } from '../internal';
import AshStatusIcon from './AshStatusIcon.vue';
import AshTimeInStage from './AshTimeInStage.vue';
const props = defineProps<{ stages: StageSummary[] }>();
const worst = (s: StageSummary): Status => (s.state === 'done' ? 'done' : s.state === 'idle' ? 'idle' : orderedCounts(s.counts)[0]?.[0] ?? 'run');
const line = (s: StageSummary) => (s.state === 'done' ? 'Complete' : s.state === 'idle' ? 'Not started'
  : orderedCounts(s.counts).map(([st, n]) => `${n} ${STATUS_META[st].label.toLowerCase()}`).join(' · ') || 'In progress');
const summary = computed(() => props.stages.map((s) => `${s.name}: ${line(s).toLowerCase()}`).join('; '));
</script>
<template>
  <div class="ash-chits" tabindex="0" :aria-label="summary">
    <span v-for="s in visibleChits(stages)" :key="s.id"
      :class="cx('ash-chit', s.state === 'done' && 'is-done', s.state === 'current' && 'is-current', orderedCounts(s.counts).length && s.state !== 'done' && 'has-counts')">
      <AshSvg :name="STAGE_META[s.id]?.icon ?? 'stages'" />
      <AshSvg v-if="s.state === 'done'" name="check-sm" cls="ash-chit__check" />
      <template v-else><span v-for="[st, n] in orderedCounts(s.counts)" :key="st" :class="`ash-count ash-count--${STATUS_META[st].countTone} ash-count--solid`">{{ n }}</span></template>
    </span>
    <div class="ash-chits__pop" role="tooltip">
      <div class="ash-label">Stages</div>
      <div v-for="s in stages" :key="s.id" class="ash-chits__row">
        <AshStatusIcon :status="worst(s)" size="sm" />
        <div>
          <div class="ash-chits__name">{{ s.name }}<small v-if="s.state === 'current'" class="ash-chits__cur">Current</small><AshTimeInStage v-if="s.time" :value="s.time" :since="s.since" /></div>
          <div class="ash-chits__line">{{ line(s) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
