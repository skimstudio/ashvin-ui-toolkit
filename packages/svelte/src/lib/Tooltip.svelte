<script>
  import { cx } from './internal.js';
  let { text, placement = 'top', children } = $props();
  const id = `ash-tip-${Math.random().toString(36).slice(2, 9)}`;
</script>
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<span class={cx('ash-tip', placement === 'bottom' && 'ash-tip--below')} tabindex="0" aria-describedby={id}>{@render children?.()}<span class="ash-tip__bubble" {id} role="tooltip">{text}</span></span>
