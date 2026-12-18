<script setup lang="ts">
import { AshSvg } from '../internal';
import AshChip from './AshChip.vue';
import AshCopyButton from './AshCopyButton.vue';
withDefaults(defineProps<{ heading: string; status?: { label: string; tone?: any } | null; subtitle?: string; back?: string; fields?: { label: string; value: string; mono?: boolean; copy?: boolean }[] }>(),
  { status: null, subtitle: '', back: '', fields: () => [] });
const emit = defineEmits<{ back: [] }>();
</script>
<template>
  <header class="ash-page-header">
    <div class="ash-page-header__lead">
      <button v-if="back" type="button" class="ash-icon-btn" :aria-label="back" :title="back" @click="emit('back')"><AshSvg name="chevron-left" /></button>
      <div class="ash-page-header__title">
        <h1>{{ heading }}<AshChip v-if="status?.label" :tone="status.tone || 'neutral'">{{ status.label }}</AshChip></h1>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
    </div>
    <dl v-if="fields.length" class="ash-kv ash-kv--inline ash-page-header__fields">
      <div v-for="f in fields" :key="f.label" class="ash-kv__item"><dt>{{ f.label }}</dt>
        <dd><AshCopyButton v-if="f.copy" :value="f.value" :label="`Copy ${f.label.toLowerCase()}`" /><span v-else :class="f.mono ? 'ash-mono' : undefined">{{ f.value }}</span></dd>
      </div>
    </dl>
    <div class="ash-page-header__actions"><slot name="actions" /></div>
  </header>
</template>
