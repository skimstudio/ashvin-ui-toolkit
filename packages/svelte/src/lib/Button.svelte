<script>
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { variant = 'primary', size = 'md', icon = '', disabled = false, type = 'button', children, ...rest } = $props();
</script>
<button {type} {disabled} class={cx('ash-btn', variant !== 'primary' && `ash-btn--${variant}`, size !== 'md' && `ash-btn--${size}`)} {...rest}>
  {#if icon}<Svg name={icon} cls="ash-btn__icon" />{/if}{@render children?.()}
</button>
