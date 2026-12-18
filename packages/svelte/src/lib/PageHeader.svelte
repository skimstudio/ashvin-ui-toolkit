<script>
  import Svg from './Svg.svelte';
  import Chip from './Chip.svelte';
  import CopyButton from './CopyButton.svelte';
  let { heading, status = null, subtitle = '', back = '', fields = [], actions, onBack } = $props();
</script>
<header class="ash-page-header">
  <div class="ash-page-header__lead">
    {#if back}<button type="button" class="ash-icon-btn" aria-label={back} title={back} onclick={() => onBack?.()}><Svg name="chevron-left" /></button>{/if}
    <div class="ash-page-header__title">
      <h1>{heading}{#if status?.label}<Chip tone={status.tone || 'neutral'}>{status.label}</Chip>{/if}</h1>
      {#if subtitle}<p>{subtitle}</p>{/if}
    </div>
  </div>
  {#if fields.length}
    <dl class="ash-kv ash-kv--inline ash-page-header__fields">
      {#each fields as f (f.label)}
        <div class="ash-kv__item"><dt>{f.label}</dt><dd>{#if f.copy}<CopyButton value={f.value} label="Copy {f.label.toLowerCase()}" />{:else}<span class={f.mono ? 'ash-mono' : undefined}>{f.value}</span>{/if}</dd></div>
      {/each}
    </dl>
  {/if}
  <div class="ash-page-header__actions">{@render actions?.()}</div>
</header>
