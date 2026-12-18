<script setup lang="ts">
import { AshSvg, cx } from '../internal';
withDefaults(defineProps<{ variant?: 'primary' | 'secondary' | 'link' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: string; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }>(),
  { variant: 'primary', size: 'md', icon: '', disabled: false, type: 'button' });
</script>
<template>
  <button :type="type" :disabled="disabled" :class="cx('ash-btn', variant !== 'primary' && `ash-btn--${variant}`, size !== 'md' && `ash-btn--${size}`)">
    <AshSvg v-if="icon" :name="icon" cls="ash-btn__icon" /><slot />
  </button>
</template>
