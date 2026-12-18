<script>
  import { filterSummary, toggleFilter, activeFilterCount } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  import { cx, dismiss } from './internal.js';
  let { categories = [], value = $bindable({}), open = $bindable(false), align = 'end', onChange, onOpenChange } = $props();
  let catKey = $state(null);
  let q = $state('');
  const cur = $derived(categories.find((c) => c.key === catKey) ?? categories[0]);
  const n = $derived(activeFilterCount(categories, value));
  const picked = $derived.by(() => { const x = cur ? value[cur.key] : undefined; return Array.isArray(x) ? x : x ? [x] : []; });
  const opts = $derived(cur ? cur.options.filter((o) => !q.trim() || o.label.toLowerCase().includes(q.trim().toLowerCase())) : []);
  function setOpen(v) { if (open === v) return; open = v; onOpenChange?.({ open: v }); }
  function set(next) { value = next; onChange?.({ value: next }); }
  function clearCat() { const next = { ...value }; delete next[cur.key]; set(next); }
</script>
<div class={cx('ash-filters', align === 'start' && 'ash-filters--start')} use:dismiss={{ open, close: () => setOpen(false) }}>
  <button type="button" class={cx('ash-ctl', n && 'is-active')} aria-haspopup="dialog" aria-expanded={open} onclick={() => setOpen(!open)}>
    <Svg name="sliders" /><span>Filters</span>{#if n}<span class="ash-count ash-count--run ash-count--solid">{n}</span>{/if}
  </button>
  {#if open && cur}
    <div class="ash-filters__panel" role="dialog" aria-label="Filters">
      <div class="ash-filters__nav">
        {#each categories as c (c.key)}
          <button type="button" class={cx('ash-filters__cat', c === cur && 'is-active')} onclick={() => { catKey = c.key; q = ''; }}><span>{c.label}</span>{#if filterSummary(c, value[c.key])}<small>{filterSummary(c, value[c.key])}</small>{/if}</button>
        {/each}
      </div>
      <div class="ash-filters__body">
        <div class="ash-filters__head"><span>{cur.label}</span><small>{cur.multi ? 'Pick any' : 'Pick one'}</small>{#if picked.length}<button type="button" class="ash-btn ash-btn--link" onclick={clearCat}>Clear</button>{/if}</div>
        {#if cur.searchable}<label class="ash-search"><Svg name="search" /><input type="search" bind:value={q} placeholder="Search {cur.label.toLowerCase()}" aria-label="Search {cur.label.toLowerCase()}" /></label>{/if}
        <div class="ash-filters__options">
          {#each opts as o (o.value)}
            <button type="button" class="ash-filters__opt" aria-pressed={picked.includes(o.value)} onclick={() => set({ ...value, [cur.key]: toggleFilter(cur, value[cur.key], o.value) })}><span class="ash-filters__tick" aria-hidden="true"></span><span>{o.label}</span>{#if o.count != null}<b>{o.count}</b>{/if}</button>
          {:else}<div class="ash-empty">No matches</div>{/each}
        </div>
      </div>
      <div class="ash-filters__foot">
        {#if n}<button type="button" class="ash-btn ash-btn--link" onclick={() => set({})}>Clear all</button>{:else}<span></span>{/if}
        <button type="button" class="ash-btn ash-btn--sm" onclick={() => setOpen(false)}>Done</button>
      </div>
    </div>
  {/if}
</div>
