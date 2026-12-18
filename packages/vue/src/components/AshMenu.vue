<script setup lang="ts">
import { watch } from 'vue';
import { AshSvg, AshMenuPanel, usePopover, cx, type MenuItem } from '../internal';
const props = withDefaults(defineProps<{ items: MenuItem[]; label?: string; triggerIcon?: string; align?: 'start' | 'end'; open?: boolean }>(),
  { label: '', triggerIcon: 'dots', align: 'start', open: false });
const emit = defineEmits<{ select: [detail: { value: string }]; openChange: [detail: { open: boolean }]; 'update:open': [open: boolean] }>();
const pop = usePopover(props.open, (open) => { emit('openChange', { open }); emit('update:open', open); });
watch(() => props.open, (v) => pop.set(v));
function pick(value: string) { pop.set(false); pop.trigger.value?.focus(); emit('select', { value }); }
</script>
<template>
  <div :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-menu', align === 'end' && 'ash-menu--end', pop.open.value && 'is-open')">
    <span class="ash-menu__trigger"><slot name="trigger" :toggle="pop.toggle" :open="pop.open.value">
      <button v-if="label" :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" class="ash-btn ash-btn--secondary" aria-haspopup="menu"
        :aria-expanded="pop.open.value" @click="pop.toggle()">{{ label }}<AshSvg name="chevron-down-sm" cls="ash-btn__icon" /></button>
      <button v-else :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" class="ash-icon-btn ash-icon-btn--ghost ash-icon-btn--sm"
        aria-haspopup="menu" :aria-expanded="pop.open.value" aria-label="More actions" @click="pop.toggle()"><AshSvg :name="triggerIcon" /></button>
    </slot></span>
    <AshMenuPanel v-if="pop.open.value" :items="items" :label="label || 'Actions'" @select="pick" />
  </div>
</template>
