<script>
  import { STATUS_META } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { status = 'idle', size = 'md', label = '' } = $props();
  const meta = $derived(STATUS_META[status] ?? STATUS_META.idle);
</script>
<span class={cx('ash-status', `ash-status--${status}`, size !== 'md' && `ash-status--${size}`)} role="img" aria-label={label || meta.label}><Svg name={meta.icon} /></span>
