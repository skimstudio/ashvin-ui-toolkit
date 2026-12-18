<script>
  let { tone = 'neutral', children } = $props();
</script>
<span class="ash-tag ash-tag--{tone}">{@render children?.()}</span>
