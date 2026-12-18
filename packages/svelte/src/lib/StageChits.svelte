<script>
  import { STATUS_META, STAGE_META, orderedCounts, visibleChits } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  import StatusIcon from './StatusIcon.svelte';
  import TimeInStage from './TimeInStage.svelte';
  import { cx } from './internal.js';
  let { stages = [] } = $props();
  const worst = (s) => (s.state === 'done' ? 'done' : s.state === 'idle' ? 'idle' : orderedCounts(s.counts)[0]?.[0] ?? 'run');
  const line = (s) => (s.state === 'done' ? 'Complete' : s.state === 'idle' ? 'Not started'
    : orderedCounts(s.counts).map(([st, n]) => `${n} ${STATUS_META[st].label.toLowerCase()}`).join(' · ') || 'In progress');
  const summary = $derived(stages.map((s) => `${s.name}: ${line(s).toLowerCase()}`).join('; '));
</script>
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="ash-chits" tabindex="0" aria-label={summary}>
  {#each visibleChits(stages) as s (s.id)}
    <span class={cx('ash-chit', s.state === 'done' && 'is-done', s.state === 'current' && 'is-current', orderedCounts(s.counts).length && s.state !== 'done' && 'has-counts')}>
      <Svg name={STAGE_META[s.id]?.icon ?? 'stages'} />
      {#if s.state === 'done'}<Svg name="check-sm" cls="ash-chit__check" />
      {:else}{#each orderedCounts(s.counts) as [st, n] (st)}<span class="ash-count ash-count--{STATUS_META[st].countTone} ash-count--solid">{n}</span>{/each}{/if}
    </span>
  {/each}
  <div class="ash-chits__pop" role="tooltip">
    <div class="ash-label">Stages</div>
    {#each stages as s (s.id)}
      <div class="ash-chits__row">
        <StatusIcon status={worst(s)} size="sm" />
        <div>
          <div class="ash-chits__name">{s.name}{#if s.state === 'current'}<small class="ash-chits__cur">Current</small>{/if}{#if s.time}<TimeInStage value={s.time} since={s.since} />{/if}</div>
          <div class="ash-chits__line">{line(s)}</div>
        </div>
      </div>
    {/each}
  </div>
</div>
