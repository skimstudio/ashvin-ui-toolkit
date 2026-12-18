<script>
  import { getContext } from 'svelte';
  let { options = [], value = $bindable(''), label = '', disabled = false, onChange } = $props();
  const field = getContext('ash-field');
</script>
<select id={field?.id} class="ash-input ash-select" {disabled} aria-label={label || undefined} aria-describedby={field?.hasNote ? field.noteId : undefined}
  onchange={(e) => { value = e.currentTarget.value; onChange?.({ value }); }}>
  {#each options as o (o.value)}<option value={o.value} selected={o.value === value}>{o.label}</option>{/each}
</select>
