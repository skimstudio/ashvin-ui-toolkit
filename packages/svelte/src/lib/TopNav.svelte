<script>
  import Svg from './Svg.svelte';
  import MenuPanel from './MenuPanel.svelte';
  import { cx, dismiss } from './internal.js';
  let { brand = 'ashvin', items = [], more = [], value = $bindable(''), brandSlot, onNavigate } = $props();
  let open = $state(false);
  const moreActive = $derived(more.some((m) => m.value === value));
  function go(v) { open = false; value = v; onNavigate?.({ value: v }); }
</script>
<nav class="ash-nav" aria-label="Main">
  {#if brandSlot}{@render brandSlot()}{:else}<span class="ash-nav__brand"><Svg name="brand-arc" /><span>{brand}</span></span>{/if}
  {#each items as it (it.value)}
    <button type="button" class={cx('ash-nav__item', it.value === value && 'is-active')} aria-current={it.value === value ? 'page' : undefined} onclick={() => go(it.value)}>{it.label}</button>
  {/each}
  {#if more.length}
    <span class="ash-nav__more"><div class={cx('ash-menu', open && 'is-open')} use:dismiss={{ open, close: () => (open = false) }}>
      <button type="button" class={cx('ash-nav__item', moreActive && 'is-active')} aria-haspopup="menu" aria-expanded={open} onclick={() => (open = !open)}>More<Svg name="chevron-down" /></button>
      {#if open}<MenuPanel items={more.map((m) => ({ ...m, selected: m.value === value }))} label="More" onselect={go} />{/if}
    </div></span>
  {/if}
</nav>
