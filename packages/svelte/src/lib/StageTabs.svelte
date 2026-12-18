<script>
  import { tick } from 'svelte';
  import { STATUS_META, stageTabLine } from '@ashvin-ui/core';
  import TimeInStage from './TimeInStage.svelte';
  import { cx } from './internal.js';
  let { stages = [], value = $bindable(), onChange } = $props();
  let list = $state();
  const sel = $derived(value ?? stages[0]?.id);
  function pick(id) { value = id; onChange?.({ value: id }); }
  async function onkeydown(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ids = stages.map((s) => s.id);
    pick(ids[(ids.indexOf(sel) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]);
    await tick();
    list.querySelector('[aria-selected="true"]')?.focus();
  }
</script>
<div bind:this={list} class="ash-stage-tabs" role="tablist" tabindex="-1" aria-label="Stages" {onkeydown}>
  {#each stages as s (s.id)}
    {@const line = stageTabLine(s)}
    <button type="button" role="tab" class={cx('ash-stage-tab', s.id === sel && 'is-active')} aria-selected={s.id === sel} tabindex={s.id === sel ? 0 : -1} onclick={() => pick(s.id)}>
      <b>{s.name}{#if s.time}<TimeInStage value={s.time} since={s.since} />{/if}</b>
      {#if line.kind === 'done'}<small class="is-done">Complete</small>
      {:else if line.kind === 'idle'}<small>Not started</small>
      {:else}<small>{#each line.items as [st, n] (st)}<span class="ash-stage-tab__status ash-stage-tab__status--{st}"><span class="ash-count ash-count--{STATUS_META[st].countTone} ash-count--solid">{n}</span>{STATUS_META[st].label}</span>{:else}In progress{/each}</small>{/if}
    </button>
  {/each}
</div>
