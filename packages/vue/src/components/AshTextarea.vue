<script setup lang="ts">
import { inject } from 'vue';
withDefaults(defineProps<{ modelValue?: string; placeholder?: string; rows?: number; label?: string }>(), { modelValue: '', placeholder: '', rows: 3, label: '' });
const emit = defineEmits<{ 'update:modelValue': [value: string]; input: [detail: { value: string }] }>();
const field = inject<{ id: string; noteId: string; hasNote: boolean } | null>('ash-field', null);
function onInput(e: Event) { const value = (e.target as HTMLTextAreaElement).value; emit('update:modelValue', value); emit('input', { value }); }
</script>
<template>
  <textarea :id="field?.id" class="ash-input ash-textarea" :rows="rows" :placeholder="placeholder" :value="modelValue" :aria-label="label || undefined"
    :aria-describedby="field?.hasNote ? field.noteId : undefined" @input="onInput"></textarea>
</template>
