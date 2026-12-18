<script setup lang="ts">
import { ref } from 'vue';
import { AshSvg } from '../internal';
withDefaults(defineProps<{ placeholder?: string }>(), { placeholder: 'Add a comment' });
const emit = defineEmits<{ submit: [detail: { value: string }] }>();
const v = ref('');
function send() { const value = v.value.trim(); if (!value) return; emit('submit', { value }); v.value = ''; }
</script>
<template>
  <form class="ash-comment" @submit.prevent="send">
    <input v-model="v" type="text" :placeholder="placeholder" :aria-label="placeholder" />
    <button type="submit" class="ash-comment__send" aria-label="Send comment" :disabled="!v.trim()"><AshSvg name="arrow-up" /></button>
  </form>
</template>
