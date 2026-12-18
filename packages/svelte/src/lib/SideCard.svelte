<script>
  import Svg from './Svg.svelte';
  import Count from './Count.svelte';
  import Chip from './Chip.svelte';
  import { cx } from './internal.js';
  let { heading, icon = '', count = '', chip = null, collapsed = $bindable(false), summary = '', draggable = true, children, grip, onToggle } = $props();
  function fold() { collapsed = !collapsed; onToggle?.({ collapsed }); }
</script>
<section class={cx('ash-side-card', collapsed && 'is-collapsed')} aria-label={heading}>
  <div class="ash-side-card__head">
    {#if icon}<span class="ash-side-card__icon" aria-hidden="true"><Svg name={icon} /></span>{/if}
    <h2 class="ash-label">{heading}</h2>
    {#if count !== ''}<Count value={count} />{/if}
    {#if chip?.label}<Chip tone={chip.tone || 'neutral'}>{chip.label}</Chip>{/if}
    <span class="ash-side-card__tools">
      {#if grip}{@render grip()}{:else if draggable}<button type="button" class="ash-grip" aria-label="Drag to move {heading}"><Svg name="grip" /></button>{/if}
      <button type="button" class="ash-side-card__fold" aria-expanded={!collapsed} aria-label="{collapsed ? 'Expand' : 'Collapse'} {heading}" onclick={fold}><Svg name={collapsed ? 'unfold' : 'fold'} /></button>
    </span>
  </div>
  {#if collapsed && summary}<div class="ash-side-card__summary">{summary}</div>{/if}
  <div class="ash-side-card__body">{@render children?.()}</div>
</section>
