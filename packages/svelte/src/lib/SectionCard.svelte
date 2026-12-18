<script>
  import Count from './Count.svelte';
  import { cx } from './internal.js';
  let { heading, count = '', countTone = 'neutral', meta = '', collapsible = false, collapsed = $bindable(false), aside, children, onToggle } = $props();
  function fold() { collapsed = !collapsed; onToggle?.({ collapsed }); }
</script>
{#snippet label()}<h3 class="ash-label">{heading}</h3>{#if count !== ''}<Count value={count} tone={countTone} />{/if}{#if meta}<span class="ash-section__meta">{meta}</span>{/if}{/snippet}
<section class={cx('ash-section', collapsed && 'is-collapsed')}>
  <div class="ash-section__head">
    {#if collapsible}
      <button type="button" class="ash-section__toggle" aria-expanded={!collapsed} onclick={fold}>{@render label()}<span class="ash-section__chev" aria-hidden="true"></span></button>
    {:else}
      {@render label()}<span class="ash-section__aside">{@render aside?.()}</span>
    {/if}
  </div>
  <div class="ash-section__body">{@render children?.()}</div>
</section>
