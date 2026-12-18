<script>
  import { segmentWidths } from '@ashvin-ui/core';
  let { segments = [], max = 0, label = '' } = $props();
  const segs = $derived(segmentWidths(segments, max));
</script>
<div class="ash-progress" role="img" aria-label={label}>{#each segs as s, i (i)}<span class="ash-progress__seg ash-progress__seg--{s.tone || 'run'}" style="width:{s.pct.toFixed(2)}%"></span>{/each}</div>
