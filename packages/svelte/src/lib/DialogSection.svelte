<script>
  let { label, aside = '', asideWarn = false, children } = $props();
</script>
<section class="ash-dsec"><div class="ash-dsec__label"><span>{label}</span>{#if aside}<small class={asideWarn ? 'is-warn' : undefined}>{aside}</small>{/if}</div>{@render children?.()}</section>
