<script setup lang="ts">
import { computed } from 'vue';
import { AshSvg } from '../internal';
type Control = 'cards' | 'panels' | 'left' | 'right';
const props = withDefaults(defineProps<{ cardsCollapsed?: boolean; leftOpen?: boolean; rightOpen?: boolean }>(), { cardsCollapsed: false, leftOpen: true, rightOpen: true });
const emit = defineEmits<{ toggle: [detail: { control: Control }] }>();
const buttons = computed(() => {
  const panels = props.leftOpen || props.rightOpen;
  return [
    { control: 'cards' as Control, icon: props.cardsCollapsed ? 'expand-all' : 'collapse-all', label: props.cardsCollapsed ? 'Expand all cards' : 'Collapse all cards', pressed: false },
    { control: 'panels' as Control, icon: panels ? 'collapse-panels' : 'expand-panels', label: panels ? 'Collapse both panels' : 'Expand both panels', pressed: false },
    { control: 'left' as Control, icon: 'panel-left', label: props.leftOpen ? 'Collapse left panel' : 'Expand left panel', pressed: !props.leftOpen },
    { control: 'right' as Control, icon: 'panel-right', label: props.rightOpen ? 'Collapse right panel' : 'Expand right panel', pressed: !props.rightOpen }
  ];
});
</script>
<template>
  <div class="ash-panel-tools" role="toolbar" aria-label="Layout">
    <template v-for="(b, i) in buttons" :key="b.control">
      <span v-if="i === 2" class="ash-panel-tools__sep"></span>
      <button type="button" class="ash-icon-btn ash-icon-btn--ghost" :aria-label="b.label" :title="b.label" :aria-pressed="b.pressed || undefined" @click="emit('toggle', { control: b.control })"><AshSvg :name="b.icon" /></button>
    </template>
  </div>
</template>
