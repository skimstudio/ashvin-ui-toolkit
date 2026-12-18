<script setup lang="ts">
import { AshSvg } from '../internal';
defineProps<{ items: { icon: string; label: string }[] }>();
const emit = defineEmits<{ expand: [detail: { index: number }] }>();
</script>
<template>
  <div class="ash-rail"><button v-for="(it, i) in items" :key="i" type="button" class="ash-icon-btn ash-icon-btn--ghost" :aria-label="`Show ${it.label}`" :title="it.label" @click="emit('expand', { index: i })"><AshSvg :name="it.icon" /></button></div>
</template>
