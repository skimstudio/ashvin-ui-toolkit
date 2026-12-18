<script>
  import Svg from './Svg.svelte';
  let { cardsCollapsed = false, leftOpen = true, rightOpen = true, onToggle } = $props();
  const buttons = $derived.by(() => {
    const panels = leftOpen || rightOpen;
    return [
      { control: 'cards', icon: cardsCollapsed ? 'expand-all' : 'collapse-all', label: cardsCollapsed ? 'Expand all cards' : 'Collapse all cards', pressed: false },
      { control: 'panels', icon: panels ? 'collapse-panels' : 'expand-panels', label: panels ? 'Collapse both panels' : 'Expand both panels', pressed: false },
      { control: 'left', icon: 'panel-left', label: leftOpen ? 'Collapse left panel' : 'Expand left panel', pressed: !leftOpen },
      { control: 'right', icon: 'panel-right', label: rightOpen ? 'Collapse right panel' : 'Expand right panel', pressed: !rightOpen }
    ];
  });
</script>
<div class="ash-panel-tools" role="toolbar" aria-label="Layout">
  {#each buttons as b, i (b.control)}
    {#if i === 2}<span class="ash-panel-tools__sep"></span>{/if}
    <button type="button" class="ash-icon-btn ash-icon-btn--ghost" aria-label={b.label} title={b.label} aria-pressed={b.pressed || undefined} onclick={() => onToggle?.({ control: b.control })}><Svg name={b.icon} /></button>
  {/each}
</div>
