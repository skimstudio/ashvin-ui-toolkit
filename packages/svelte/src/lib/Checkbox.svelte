<script>
  let { checked = $bindable(false), indeterminate = $bindable(false), label = '', ariaLabel = '', disabled = false, onChange } = $props();
</script>
<label class="ash-check">
  <input type="checkbox" class="ash-check__box" bind:checked bind:indeterminate {disabled} aria-label={!label && ariaLabel ? ariaLabel : undefined}
    onchange={() => onChange?.({ checked })} />
  {#if label}<span>{label}</span>{/if}
</label>
