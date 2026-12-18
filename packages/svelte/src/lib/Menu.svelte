<script>
  import Svg from './Svg.svelte';
  import MenuPanel from './MenuPanel.svelte';
  import { cx, dismiss } from './internal.js';
  let { items = [], label = '', triggerIcon = 'dots', align = 'start', open = $bindable(false), trigger, onSelect, onOpenChange } = $props();
  let btn = $state();
  function set(v) { if (open === v) return; open = v; onOpenChange?.({ open: v }); }
  function pick(value) { set(false); btn?.focus(); onSelect?.({ value }); }
</script>
<div class={cx('ash-menu', align === 'end' && 'ash-menu--end', open && 'is-open')} use:dismiss={{ open, close: () => set(false) }}>
  <span class="ash-menu__trigger">
    {#if trigger}{@render trigger({ toggle: () => set(!open), open })}
    {:else if label}
      <button bind:this={btn} type="button" class="ash-btn ash-btn--secondary" aria-haspopup="menu" aria-expanded={open} onclick={() => set(!open)}>{label}<Svg name="chevron-down-sm" cls="ash-btn__icon" /></button>
    {:else}
      <button bind:this={btn} type="button" class="ash-icon-btn ash-icon-btn--ghost ash-icon-btn--sm" aria-haspopup="menu" aria-expanded={open} aria-label="More actions" onclick={() => set(!open)}><Svg name={triggerIcon} /></button>
    {/if}
  </span>
  {#if open}<MenuPanel {items} label={label || 'Actions'} onselect={pick} />{/if}
</div>
