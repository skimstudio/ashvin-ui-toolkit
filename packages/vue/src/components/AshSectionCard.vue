<script setup lang="ts">
import { ref, watch } from 'vue';
import { cx } from '../internal';
import AshCount from './AshCount.vue';
const props = withDefaults(defineProps<{ heading: string; count?: string | number; countTone?: string; meta?: string; collapsible?: boolean; collapsed?: boolean }>(),
  { count: '', countTone: 'neutral', meta: '', collapsible: false, collapsed: false });
const emit = defineEmits<{ toggle: [detail: { collapsed: boolean }]; 'update:collapsed': [collapsed: boolean] }>();
const c = ref(props.collapsed);
watch(() => props.collapsed, (v) => (c.value = v));
function fold() { c.value = !c.value; emit('update:collapsed', c.value); emit('toggle', { collapsed: c.value }); }
</script>
<template>
  <section :class="cx('ash-section', c && 'is-collapsed')">
    <div class="ash-section__head">
      <button v-if="collapsible" type="button" class="ash-section__toggle" :aria-expanded="!c" @click="fold">
        <h3 class="ash-label">{{ heading }}</h3><AshCount v-if="count !== ''" :value="count" :tone="countTone" /><span v-if="meta" class="ash-section__meta">{{ meta }}</span>
        <span class="ash-section__chev" aria-hidden="true"></span>
      </button>
      <template v-else>
        <h3 class="ash-label">{{ heading }}</h3><AshCount v-if="count !== ''" :value="count" :tone="countTone" /><span v-if="meta" class="ash-section__meta">{{ meta }}</span>
        <span class="ash-section__aside"><slot name="aside" /></span>
      </template>
    </div>
    <div class="ash-section__body"><slot /></div>
  </section>
</template>
