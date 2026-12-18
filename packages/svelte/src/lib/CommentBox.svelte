<script>
  import Svg from './Svg.svelte';
  let { placeholder = 'Add a comment', onSubmit } = $props();
  let draft = $state('');
  function send(e) { e.preventDefault(); const value = draft.trim(); if (!value) return; onSubmit?.({ value }); draft = ''; }
</script>
<form class="ash-comment" onsubmit={send}>
  <input type="text" bind:value={draft} {placeholder} aria-label={placeholder} />
  <button type="submit" class="ash-comment__send" aria-label="Send comment" disabled={!draft.trim()}><Svg name="arrow-up" /></button>
</form>
