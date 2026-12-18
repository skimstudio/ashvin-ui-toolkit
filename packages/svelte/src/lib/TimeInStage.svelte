<script>
  import Svg from './Svg.svelte';
  let { value, since = '' } = $props();
</script>
<span class="ash-time" title={since ? `In this stage ${value}, since ${since}` : `In this stage ${value}`}><Svg name="clock" /><span>{value}</span></span>
