<script>
  import { FEED_ICON, initials } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  import Chip from './Chip.svelte';
  let { items = [] } = $props();
</script>
<ol class="ash-feed">
  {#each items as it, i (i)}
    <li class="ash-feed__item ash-feed__item--{it.kind || 'event'}">
      <span class="ash-feed__icon" aria-hidden="true">{#if it.kind === 'note'}{initials(it.author)}{:else if FEED_ICON[it.kind || 'event']}<Svg name={FEED_ICON[it.kind || 'event']} />{/if}</span>
      <div>
        <div class="ash-feed__meta">{it.date ?? ''}{#if it.stage} · <span class="ash-feed__stage">{it.stage}</span>{/if}</div>
        {#if it.kind !== 'note'}<p class="ash-feed__text">{#if it.actor}<b>{it.actor}</b> {/if}{it.text ?? ''}{#if it.statusChip} <Chip tone="wait">{it.statusChip}</Chip>{/if}</p>{/if}
        {#if it.sub}<p class="ash-feed__sub">{it.sub}</p>{/if}
        {#if it.chips?.length}<div class="ash-feed__chips">{#each it.chips as c (c)}<Chip tone="done" icon="check-sm">{c}</Chip>{/each}</div>{/if}
        {#if it.comment}<div class="ash-feed__comment"><b>{it.author}</b>{it.comment}</div>{/if}
      </div>
    </li>
  {/each}
</ol>
