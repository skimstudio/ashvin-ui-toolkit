<script>
  import { STAGE_META } from '@ashvin-ui/core';
  import StageIcon from './StageIcon.svelte';
  import TimeInStage from './TimeInStage.svelte';
  let { stage, name = '', time = '', since = '', movedAhead = false, movedReason = '' } = $props();
</script>
<div class="ash-stage-cell">
  <span class="ash-stage-cell__name"><StageIcon {stage} /><span>{name || STAGE_META[stage]?.name}</span></span>
  {#if time || movedAhead}
    <span class="ash-stage-cell__sub">
      {#if time}<TimeInStage value={time} {since} />{/if}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      {#if movedAhead}<span class="ash-stage-cell__moved" tabindex="0" title={movedReason || 'Moved ahead before the previous stage closed'}>Moved ahead</span>{/if}
    </span>
  {/if}
</div>
