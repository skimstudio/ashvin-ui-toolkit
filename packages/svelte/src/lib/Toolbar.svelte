<script>
  let { search, end, children } = $props();
</script>
<div class="ash-toolbar" role="toolbar">
  <div class="ash-toolbar__search">{@render search?.()}</div>
  {@render children?.()}
  <div class="ash-toolbar__end">{@render end?.()}</div>
</div>
