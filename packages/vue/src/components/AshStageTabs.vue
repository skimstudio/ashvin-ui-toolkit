<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { STATUS_META, stageTabLine, type StageSummary } from '@ashvin-ui/core';
import { cx } from '../internal';
import AshTimeInStage from './AshTimeInStage.vue';
const props = withDefaults(defineProps<{ stages: StageSummary[]; modelValue?: string }>(), { modelValue: undefined });
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [detail: { value: string }] }>();
const v = ref(props.modelValue ?? props.stages[0]?.id ?? '');
watch(() => props.modelValue, (x) => { if (x !== undefined) v.value = x; });
const list = ref<HTMLElement | null>(null);
function pick(id: string) { v.value = id; emit('update:modelValue', id); emit('change', { value: id }); }
function onKey(e: KeyboardEvent) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const ids = props.stages.map((s) => s.id as string);
  pick(ids[(ids.indexOf(v.value) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]);
  nextTick(() => list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
}
</script>
<template>
  <div ref="list" class="ash-stage-tabs" role="tablist" aria-label="Stages" @keydown="onKey">
    <button v-for="s in stages" :key="s.id" type="button" role="tab" :class="cx('ash-stage-tab', s.id === v && 'is-active')" :aria-selected="s.id === v" :tabindex="s.id === v ? 0 : -1" @click="pick(s.id)">
      <b>{{ s.name }}<AshTimeInStage v-if="s.time" :value="s.time" :since="s.since" /></b>
      <small v-if="stageTabLine(s).kind === 'done'" class="is-done">Complete</small>
      <small v-else-if="stageTabLine(s).kind === 'idle'">Not started</small>
      <small v-else>
        <span v-for="[st, n] in stageTabLine(s).items" :key="st" :class="`ash-stage-tab__status ash-stage-tab__status--${st}`"><span :class="`ash-count ash-count--${STATUS_META[st].countTone} ash-count--solid`">{{ n }}</span>{{ STATUS_META[st].label }}</span>
        <template v-if="!stageTabLine(s).items.length">In progress</template>
      </small>
    </button>
  </div>
</template>
