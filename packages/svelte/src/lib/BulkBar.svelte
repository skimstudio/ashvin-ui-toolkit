<script>
  let { count, noun = 'selected', children, onClear } = $props();
</script>
<div class="ash-bulk" role="toolbar" aria-label="Bulk actions">
  <span class="ash-bulk__count" aria-live="polite">{count} {noun}</span>
  {@render children?.()}
  <div class="ash-bulk__end"><button type="button" class="ash-btn ash-btn--link" onclick={() => onClear?.()}>Clear selection</button></div>
</div>
