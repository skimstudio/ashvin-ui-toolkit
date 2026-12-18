<script setup lang="ts">
import { inject } from 'vue';
import { cx } from '../internal';
withDefaults(defineProps<{ modelValue?: string | number; type?: string; placeholder?: string; mono?: boolean; invalid?: boolean; disabled?: boolean; label?: string }>(),
  { modelValue: '', type: 'text', placeholder: '', mono: false, invalid: false, disabled: false, label: '' });
const emit = defineEmits<{ 'update:modelValue': [value: string]; input: [detail: { value: string }]; change: [detail: { value: string }] }>();
const field = inject<{ id: string; noteId: string; hasNote: boolean } | null>('ash-field', null);
function onInput(e: Event) { const value = (e.target as HTMLInputElement).value; emit('update:modelValue', value); emit('input', { value }); }
</script>
<template>
  <input :id="field?.id" :type="type" :value="modelValue" :placeholder="placeholder" :disabled="disabled" :aria-label="label || undefined"
    :aria-invalid="invalid || undefined" :aria-describedby="field?.hasNote ? field.noteId : undefined"
    :class="cx('ash-input', mono && 'ash-input--mono', invalid && 'is-invalid')"
    @input="onInput" @change="emit('change', { value: ($event.target as HTMLInputElement).value })" />
</template>
