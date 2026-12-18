<script>
  import { cx } from './internal.js';
  let { options = [], onSelect } = $props();
</script>
<div class="ash-options">
  {#each options as o (o.value)}<button type="button" class={cx('ash-option', o.danger && 'is-danger')} onclick={() => onSelect?.({ value: o.value })}><span>{o.label}</span>{#if o.description}<small>{o.description}</small>{/if}</button>{/each}
</div>
