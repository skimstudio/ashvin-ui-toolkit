<script setup lang="ts">
import { ref, watch, nextTick, useId } from 'vue';
import { AshSvg, cx } from '../internal';
const props = withDefaults(defineProps<{ open?: boolean; heading: string; context?: string; note?: string; width?: number; inline?: boolean }>(), { open: false, context: '', note: '', width: 480, inline: false });
const emit = defineEmits<{ close: []; 'update:open': [open: boolean] }>();
const id = useId();
const box = ref<HTMLElement | null>(null);
let returnTo: HTMLElement | null = null;
watch(() => props.open, (o) => {
  if (props.inline || typeof document === 'undefined') return;
  if (o) { returnTo = document.activeElement as HTMLElement; nextTick(() => box.value?.focus()); }
  else returnTo?.focus?.();
}, { immediate: true });
function close() { emit('update:open', false); emit('close'); }
</script>
<template>
  <div v-if="open" :class="cx('ash-scrim', inline && 'ash-scrim--inline')" @click.self="close">
    <div ref="box" class="ash-dialog" role="dialog" :aria-modal="!inline" :aria-labelledby="id" tabindex="-1" :style="{ '--ash-dialog-width': `${width}px` }" @keydown.esc.stop="close">
      <div class="ash-dialog__head">
        <div class="ash-dialog__titles"><h2 :id="id">{{ heading }}</h2><p v-if="context">{{ context }}</p></div>
        <button type="button" class="ash-dialog__close" aria-label="Close" @click="close"><AshSvg name="close" /></button>
      </div>
      <div class="ash-dialog__body"><slot /></div>
      <div class="ash-dialog__foot"><span v-if="note" class="ash-dialog__note">{{ note }}</span><slot name="footer" /></div>
    </div>
  </div>
</template>
