<script setup lang="ts">
withDefaults(defineProps<{ label: string; aside?: string; asideWarn?: boolean }>(), { aside: '', asideWarn: false });
</script>
<template>
  <section class="ash-dsec"><div class="ash-dsec__label"><span>{{ label }}</span><small v-if="aside" :class="asideWarn ? 'is-warn' : undefined">{{ aside }}</small></div><slot /></section>
</template>
