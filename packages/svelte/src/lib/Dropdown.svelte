<script>
  import Svg from './Svg.svelte';
  import MenuPanel from './MenuPanel.svelte';
  import { cx, dismiss } from './internal.js';
  let { options = [], value = $bindable(), defaultValue, icon = '', prefix = '', heading = '', label = '', onChange } = $props();
  let open = $state(false);
  let btn = $state();
  const sel = $derived(value ?? defaultValue ?? options[0]?.value ?? '');
  const cur = $derived(options.find((o) => o.value === sel) ?? options[0]);
  const active = $derived(defaultValue !== undefined && sel !== defaultValue);
  const items = $derived([...(heading ? [{ heading }] : []), ...options.map((o) => ({ ...o, selected: o.value === sel }))]);
  function pick(v) { open = false; btn?.focus(); value = v; onChange?.({ value: v }); }
</script>
<div class={cx('ash-menu', open && 'is-open')} use:dismiss={{ open, close: () => (open = false) }}>
  <button bind:this={btn} type="button" class={cx('ash-ctl', active && 'is-active')} aria-haspopup="menu" aria-expanded={open}
    aria-label={label ? `${label}: ${cur?.label ?? ''}` : undefined} onclick={() => (open = !open)}>
    {#if icon}<Svg name={icon} />{/if}<span>{prefix}{cur?.label}</span><Svg name="chevron-down-sm" cls="ash-ctl__chev" />
  </button>
  {#if open}<MenuPanel {items} label={label || heading || 'Options'} onselect={pick} />{/if}
</div>
