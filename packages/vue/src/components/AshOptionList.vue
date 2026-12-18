<script setup lang="ts">
defineProps<{ options: { value: string; label: string; description?: string; danger?: boolean }[] }>();
const emit = defineEmits<{ select: [detail: { value: string }] }>();
</script>
<template>
  <div class="ash-options">
    <button v-for="o in options" :key="o.value" type="button" :class="['ash-option', o.danger && 'is-danger']" @click="emit('select', { value: o.value })"><span>{{ o.label }}</span><small v-if="o.description">{{ o.description }}</small></button>
  </div>
</template>
