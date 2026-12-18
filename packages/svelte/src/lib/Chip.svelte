<script>
  import Svg from './Svg.svelte';
  let { tone = 'neutral', icon = '', children } = $props();
</script>
<span class="ash-chip ash-chip--{tone}">{#if icon}<Svg name={icon} />{/if}{@render children?.()}</span>
