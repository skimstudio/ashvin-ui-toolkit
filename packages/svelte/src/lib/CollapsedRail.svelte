<script>
  import Svg from './Svg.svelte';
  let { items = [], onExpand } = $props();
</script>
<div class="ash-rail">{#each items as it, i (i)}<button type="button" class="ash-icon-btn ash-icon-btn--ghost" aria-label="Show {it.label}" title={it.label} onclick={() => onExpand?.({ index: i })}><Svg name={it.icon} /></button>{/each}</div>
