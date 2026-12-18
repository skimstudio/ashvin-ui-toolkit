<script setup lang="ts">
import { inject } from 'vue';
withDefaults(defineProps<{ options: { value: string; label: string }[]; modelValue?: string; label?: string; disabled?: boolean }>(), { modelValue: '', label: '', disabled: false });
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [detail: { value: string }] }>();
const field = inject<{ id: string; noteId: string; hasNote: boolean } | null>('ash-field', null);
function onChange(e: Event) { const value = (e.target as HTMLSelectElement).value; emit('update:modelValue', value); emit('change', { value }); }
</script>
<template>
  <select :id="field?.id" class="ash-input ash-select" :value="modelValue" :disabled="disabled" :aria-label="label || undefined"
    :aria-describedby="field?.hasNote ? field.noteId : undefined" @change="onChange">
    <option v-for="o in options" :key="o.value" :value="o.value" :selected="o.value === modelValue">{{ o.label }}</option>
  </select>
</template>
