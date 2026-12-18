<script>
  import Svg from './Svg.svelte';
  let { name, size = 16, label = '' } = $props();
</script>
<span class="ash-icon" style="--ash-icon-size:{size}px" role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'}><Svg {name} /></span>
