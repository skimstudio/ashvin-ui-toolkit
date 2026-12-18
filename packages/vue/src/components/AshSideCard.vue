<script setup lang="ts">
import { ref, watch } from 'vue';
import { AshSvg, cx } from '../internal';
import AshCount from './AshCount.vue';
import AshChip from './AshChip.vue';
const props = withDefaults(defineProps<{ heading: string; icon?: string; count?: string | number; chip?: { label: string; tone?: any } | null; collapsed?: boolean; summary?: string; draggable?: boolean }>(),
  { icon: '', count: '', chip: null, collapsed: false, summary: '', draggable: true });
const emit = defineEmits<{ toggle: [detail: { collapsed: boolean }]; 'update:collapsed': [collapsed: boolean] }>();
const c = ref(props.collapsed);
watch(() => props.collapsed, (v) => (c.value = v));
function fold() { c.value = !c.value; emit('update:collapsed', c.value); emit('toggle', { collapsed: c.value }); }
</script>
<template>
  <section :class="cx('ash-side-card', c && 'is-collapsed')" :aria-label="heading">
    <div class="ash-side-card__head">
      <span v-if="icon" class="ash-side-card__icon" aria-hidden="true"><AshSvg :name="icon" /></span>
      <h2 class="ash-label">{{ heading }}</h2>
      <AshCount v-if="count !== ''" :value="count" />
      <AshChip v-if="chip?.label" :tone="chip.tone || 'neutral'">{{ chip.label }}</AshChip>
      <span class="ash-side-card__tools">
        <slot name="grip"><button v-if="draggable" type="button" class="ash-grip" :aria-label="`Drag to move ${heading}`"><AshSvg name="grip" /></button></slot>
        <button type="button" class="ash-side-card__fold" :aria-expanded="!c" :aria-label="`${c ? 'Expand' : 'Collapse'} ${heading}`" @click="fold"><AshSvg :name="c ? 'unfold' : 'fold'" /></button>
      </span>
    </div>
    <div v-if="c && summary" class="ash-side-card__summary">{{ summary }}</div>
    <div class="ash-side-card__body"><slot /></div>
  </section>
</template>
