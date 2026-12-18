<script>
  import { segmentWidths } from '@ashvin-ui/core';
  import Avatar from './Avatar.svelte';
  let { name, attention = 0, waiting = 0, max = 0, selected = false, unassigned = false, ...rest } = $props();
  const caption = $derived([attention ? `${attention} need${attention === 1 ? 's' : ''} attention` : '', waiting ? `${waiting} waiting` : ''].filter(Boolean).join(' · ') || 'Nothing open');
  const segs = $derived(segmentWidths([{ value: attention, tone: 'you' }, { value: waiting, tone: 'wait' }], max || attention + waiting));
</script>
<button type="button" class="ash-workload" aria-pressed={!!selected} {...rest}>
  <span class="ash-workload__head"><Avatar {name} variant={unassigned ? 'unassigned' : 'person'} /><span>{name}</span><b>{attention + waiting}</b></span>
  <span class="ash-progress" aria-hidden="true">{#each segs as s (s.tone)}<span class="ash-progress__seg ash-progress__seg--{s.tone}" style="width:{s.pct.toFixed(2)}%"></span>{/each}</span>
  <span class="ash-workload__caption">{caption}</span>
</button>
