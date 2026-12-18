<script setup lang="ts">
import { computed } from 'vue';
import { AshSvg, AshMenuPanel, usePopover, cx, type MenuItem } from '../internal';
const props = withDefaults(defineProps<{ label: string; variant?: 'primary' | 'secondary'; size?: 'sm' | 'md'; items?: MenuItem[]; menuLabel?: string }>(),
  { variant: 'primary', size: 'sm', items: () => [], menuLabel: 'More actions' });
const emit = defineEmits<{ action: []; select: [detail: { value: string }] }>();
const pop = usePopover();
const b = computed(() => cx('ash-btn', props.variant === 'secondary' && 'ash-btn--secondary', props.size !== 'md' && `ash-btn--${props.size}`));
function pick(value: string) { pop.set(false); pop.trigger.value?.focus(); emit('select', { value }); }
</script>
<template>
  <div :class="cx('ash-split', variant === 'secondary' && 'ash-split--secondary')">
    <button type="button" :class="b" @click="emit('action')">{{ label }}</button>
    <div :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-menu', 'ash-menu--end', pop.open.value && 'is-open')">
      <button :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" :class="cx(b, 'ash-split__toggle')" aria-haspopup="menu"
        :aria-expanded="pop.open.value" :aria-label="menuLabel" @click="pop.toggle()"><AshSvg name="chevron-down-sm" /></button>
      <AshMenuPanel v-if="pop.open.value" :items="items" :label="menuLabel" @select="pick" />
    </div>
  </div>
</template>
