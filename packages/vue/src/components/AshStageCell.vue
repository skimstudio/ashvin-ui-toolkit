<script setup lang="ts">
import { STAGE_META, type StageId } from '@ashvin-ui/core';
import AshStageIcon from './AshStageIcon.vue';
import AshTimeInStage from './AshTimeInStage.vue';
withDefaults(defineProps<{ stage: StageId; name?: string; time?: string; since?: string; movedAhead?: boolean; movedReason?: string }>(), { name: '', time: '', since: '', movedAhead: false, movedReason: '' });
</script>
<template>
  <div class="ash-stage-cell">
    <span class="ash-stage-cell__name"><AshStageIcon :stage="stage" /><span>{{ name || STAGE_META[stage]?.name }}</span></span>
    <span v-if="time || movedAhead" class="ash-stage-cell__sub">
      <AshTimeInStage v-if="time" :value="time" :since="since" />
      <span v-if="movedAhead" class="ash-stage-cell__moved" tabindex="0" :title="movedReason || 'Moved ahead before the previous stage closed'">Moved ahead</span>
    </span>
  </div>
</template>
