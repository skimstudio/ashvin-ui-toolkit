<script setup lang="ts">
import { provide, useId } from 'vue';
const props = withDefaults(defineProps<{ label: string; hint?: string; error?: string; optional?: boolean }>(), { hint: '', error: '', optional: false });
const id = useId();
// AshInput, AshTextarea and AshSelect pick these up so the label and note describe them.
provide('ash-field', { id, noteId: `${id}-note`, get hasNote() { return !!(props.hint || props.error); } });
</script>
<template>
  <div class="ash-field">
    <label class="ash-field__label" :for="id">{{ label }}<template v-if="optional"> <small>(optional)</small></template></label>
    <slot />
    <span v-if="error" class="ash-field__error" :id="`${id}-note`" role="alert">{{ error }}</span>
    <span v-else-if="hint" class="ash-field__hint" :id="`${id}-note`">{{ hint }}</span>
  </div>
</template>
