<script>
  import { DOC_STATE_ICON } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  let { items = [], onOpen } = $props();
  const words = { done: 'Received', missing: 'Missing' };
</script>
<ul class="ash-docs">
  {#each items as d, i (i)}
    <li><button type="button" class="ash-doc" onclick={() => onOpen?.({ index: i })}>
      <span class="ash-doc__icon" aria-hidden="true"><Svg name={d.icon || 'document'} /></span>
      <span class="ash-doc__text"><b>{d.title}</b><small>{d.meta ?? ''}</small></span>
      {#if d.state}<span class="ash-doc__state ash-doc__state--{d.state}" title={words[d.state]}><Svg name={DOC_STATE_ICON[d.state]} /><span class="ash-sr">{words[d.state]}</span></span>{/if}
    </button></li>
  {/each}
</ul>
