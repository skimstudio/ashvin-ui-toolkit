<script>
  import { cx } from './internal.js';
  let { options = [], value = $bindable(), size = 'md', fill = false, label = '', onChange } = $props();
  const sel = $derived(value ?? options[0]?.value);
  function pick(v) { value = v; onChange?.({ value: v }); }
</script>
<div class={cx('ash-seg', size === 'sm' && 'ash-seg--sm', fill && 'ash-seg--fill')} role="group" aria-label={label || undefined}>
  {#each options as o (o.value)}
    <button type="button" class="ash-seg__item" aria-pressed={o.value === sel} onclick={() => pick(o.value)}>{o.label}{#if o.count != null} <span class="ash-count ash-count--{o.tone || 'neutral'}">{o.count}</span>{/if}</button>
  {/each}
</div>
