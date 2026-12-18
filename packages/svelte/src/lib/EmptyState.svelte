<script>
  let { heading, description = '', children } = $props();
</script>
<div class="ash-empty"><b>{heading}</b>{#if description}<p>{description}</p>{/if}{@render children?.()}</div>
