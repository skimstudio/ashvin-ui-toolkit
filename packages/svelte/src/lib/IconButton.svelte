<script>
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { icon, label, variant = 'outline', size = 'md', pressed = false, ...rest } = $props();
</script>
<button type="button" aria-label={label} title={label} aria-pressed={pressed || undefined}
  class={cx('ash-icon-btn', variant === 'ghost' && 'ash-icon-btn--ghost', size === 'sm' && 'ash-icon-btn--sm')} {...rest}><Svg name={icon} /></button>
