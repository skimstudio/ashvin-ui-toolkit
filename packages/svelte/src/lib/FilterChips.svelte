<script>
  import Svg from './Svg.svelte';
  let { chips = [], onRemove, onClear } = $props();
</script>
{#if chips.length}
  <div class="ash-chips">
    {#each chips as c (c.key)}<span class="ash-fchip">{c.label}: {c.value}<button type="button" aria-label="Remove {c.label} filter" onclick={() => onRemove?.({ key: c.key })}><Svg name="x" /></button></span>{/each}
    <button type="button" class="ash-btn ash-btn--link" onclick={() => onClear?.()}>Clear all</button>
  </div>
{/if}
