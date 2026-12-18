<script setup lang="ts">
import { VERIFY_ICON } from '@ashvin-ui/core';
import { AshSvg } from '../internal';
withDefaults(defineProps<{ status?: 'verified' | 'unverified' | 'checking'; label: string }>(), { status: 'verified' });
const words = { verified: 'Verified', unverified: 'Not verified', checking: 'Checking' };
</script>
<template>
  <span :class="`ash-verify ash-verify--${status}`" :title="words[status]"><AshSvg :name="VERIFY_ICON[status]" /><span>{{ label }}</span><span class="ash-sr">, {{ words[status] }}</span></span>
</template>
