<script setup lang="ts">
import { ref, watch } from 'vue';
import { AshSvg, cx } from '../internal';
const props = withDefaults(defineProps<{ modelValue?: string; placeholder?: string; label?: string; grow?: boolean }>(), { modelValue: '', placeholder: 'Search', label: 'Search', grow: false });
const emit = defineEmits<{ 'update:modelValue': [value: string]; input: [detail: { value: string }] }>();
const v = ref(props.modelValue);
watch(() => props.modelValue, (x) => (v.value = x));
function onInput(e: Event) { v.value = (e.target as HTMLInputElement).value; emit('update:modelValue', v.value); emit('input', { value: v.value }); }
</script>
<template>
  <label :class="cx('ash-search', grow && 'ash-search--grow')"><AshSvg name="search" />
    <input type="search" :value="v" :placeholder="placeholder" :aria-label="label" @input="onInput" />
  </label>
</template>
