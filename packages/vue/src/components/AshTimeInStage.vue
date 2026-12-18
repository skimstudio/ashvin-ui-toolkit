<script setup lang="ts">
import { computed } from 'vue';
import { AshSvg } from '../internal';
const props = withDefaults(defineProps<{ value: string; since?: string }>(), { since: '' });
const tip = computed(() => (props.since ? `In this stage ${props.value}, since ${props.since}` : `In this stage ${props.value}`));
</script>
<template><span class="ash-time" :title="tip"><AshSvg name="clock" /><span>{{ value }}</span></span></template>
