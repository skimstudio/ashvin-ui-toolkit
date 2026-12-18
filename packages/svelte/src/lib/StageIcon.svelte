<script>
  import { STAGE_META } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { stage, boxed = false } = $props();
  const meta = $derived(STAGE_META[stage] ?? STAGE_META.qual);
</script>
<span class={cx('ash-stage-icon', boxed && 'ash-stage-icon--boxed')} title={meta.name}><Svg name={meta.icon} /></span>
