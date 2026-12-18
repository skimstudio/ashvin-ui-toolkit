<script>
  import { setContext } from 'svelte';
  let { label, hint = '', error = '', optional = false, children } = $props();
  const id = `ash-field-${Math.random().toString(36).slice(2, 9)}`;
  // Input, Textarea and Select read this so the label and the note point at them.
  setContext('ash-field', { id, noteId: `${id}-note`, get hasNote() { return !!(hint || error); } });
</script>
<div class="ash-field">
  <label class="ash-field__label" for={id}>{label}{#if optional} <small>(optional)</small>{/if}</label>
  {@render children?.()}
  {#if error}<span class="ash-field__error" id="{id}-note" role="alert">{error}</span>
  {:else if hint}<span class="ash-field__hint" id="{id}-note">{hint}</span>{/if}
</div>
