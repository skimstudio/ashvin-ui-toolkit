<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { AshSvg, AshMenuPanel, usePopover, cx } from '../internal';
interface Item { value: string; label: string }
const props = withDefaults(defineProps<{ brand?: string; items: Item[]; more?: Item[]; value?: string }>(), { brand: 'ashvin', more: () => [], value: '' });
const emit = defineEmits<{ navigate: [detail: { value: string }] }>();
const v = ref(props.value);
watch(() => props.value, (x) => (v.value = x));
const pop = usePopover();
const moreActive = computed(() => props.more.some((m) => m.value === v.value));
function go(val: string) { pop.set(false); v.value = val; emit('navigate', { value: val }); }
</script>
<template>
  <nav class="ash-nav" aria-label="Main">
    <slot name="brand"><span class="ash-nav__brand"><AshSvg name="brand-arc" /><span>{{ brand }}</span></span></slot>
    <button v-for="it in items" :key="it.value" type="button" :class="cx('ash-nav__item', it.value === v && 'is-active')" :aria-current="it.value === v ? 'page' : undefined" @click="go(it.value)">{{ it.label }}</button>
    <span v-if="more.length" class="ash-nav__more">
      <div :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-menu', pop.open.value && 'is-open')">
        <button :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" :class="cx('ash-nav__item', moreActive && 'is-active')" aria-haspopup="menu" :aria-expanded="pop.open.value" @click="pop.toggle()">More<AshSvg name="chevron-down" /></button>
        <AshMenuPanel v-if="pop.open.value" :items="more.map((m) => ({ ...m, selected: m.value === v }))" label="More" @select="go" />
      </div>
    </span>
  </nav>
</template>
