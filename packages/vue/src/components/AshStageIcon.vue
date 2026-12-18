<script setup lang="ts">
import { computed } from 'vue';
import { STAGE_META, type StageId } from '@ashvin-ui/core';
import { AshSvg, cx } from '../internal';
const props = withDefaults(defineProps<{ stage: StageId; boxed?: boolean }>(), { boxed: false });
const meta = computed(() => STAGE_META[props.stage] ?? STAGE_META.qual);
</script>
<template><span :class="cx('ash-stage-icon', boxed && 'ash-stage-icon--boxed')" :title="meta.name"><AshSvg :name="meta.icon" /></span></template>
