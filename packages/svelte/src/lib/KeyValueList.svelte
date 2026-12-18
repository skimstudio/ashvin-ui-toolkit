<script>
  let { items = [], variant = 'grid', columns = 2 } = $props();
</script>
<dl class={variant === 'inline' ? 'ash-kv ash-kv--inline' : 'ash-kv'} style="--ash-kv-cols:{columns}">
  {#each items as it, i (i)}<div class="ash-kv__item"><dt>{it.label}</dt><dd class={it.mono ? 'ash-mono' : undefined}>{it.value}</dd></div>{/each}
</dl>
