<script>
  import Svg from './Svg.svelte';
  let { label = 'Drag to move this card', onMove, ...rest } = $props();
  const dirs = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  function onkeydown(e) { const d = dirs[e.key]; if (d && e.altKey) { e.preventDefault(); onMove?.({ direction: d }); } }
</script>
<button type="button" class="ash-grip" aria-label={label} title={`${label}. Alt and the arrow keys move it.`} {onkeydown} {...rest}><Svg name="grip" /></button>
