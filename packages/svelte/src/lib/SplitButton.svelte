<script>
  import Svg from './Svg.svelte';
  import MenuPanel from './MenuPanel.svelte';
  import { cx, dismiss } from './internal.js';
  let { label, variant = 'primary', size = 'sm', items = [], menuLabel = 'More actions', onAction, onSelect } = $props();
  let open = $state(false);
  let toggle = $state();
  const b = $derived(cx('ash-btn', variant === 'secondary' && 'ash-btn--secondary', size !== 'md' && `ash-btn--${size}`));
  function pick(value) { open = false; toggle?.focus(); onSelect?.({ value }); }
</script>
<div class={cx('ash-split', variant === 'secondary' && 'ash-split--secondary')}>
  <button type="button" class={b} onclick={() => onAction?.()}>{label}</button>
  <div class={cx('ash-menu', 'ash-menu--end', open && 'is-open')} use:dismiss={{ open, close: () => (open = false) }}>
    <button bind:this={toggle} type="button" class={cx(b, 'ash-split__toggle')} aria-haspopup="menu" aria-expanded={open} aria-label={menuLabel} onclick={() => (open = !open)}><Svg name="chevron-down-sm" /></button>
    {#if open}<MenuPanel {items} label={menuLabel} onselect={pick} />{/if}
  </div>
</div>
