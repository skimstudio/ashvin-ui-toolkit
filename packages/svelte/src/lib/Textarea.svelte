<script>
  import { getContext } from 'svelte';
  let { value = $bindable(''), placeholder = '', rows = 3, label = '', onInput } = $props();
  const field = getContext('ash-field');
</script>
<textarea id={field?.id} class="ash-input ash-textarea" {rows} {placeholder} aria-label={label || undefined}
  aria-describedby={field?.hasNote ? field.noteId : undefined} bind:value oninput={() => onInput?.({ value })}></textarea>
