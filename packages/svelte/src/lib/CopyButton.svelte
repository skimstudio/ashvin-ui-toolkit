<script>
  import { onDestroy } from 'svelte';
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { value, label = 'Copy', onCopy } = $props();
  let copied = $state(false);
  let t;
  async function copy() {
    try { await navigator.clipboard.writeText(value); } catch { /* clipboard may be blocked */ }
    copied = true;
    onCopy?.({ value });
    clearTimeout(t);
    t = setTimeout(() => (copied = false), 1500);
  }
  onDestroy(() => clearTimeout(t));
</script>
<button type="button" class={cx('ash-copy', copied && 'is-copied')} aria-label={`${label}: ${value}`} title={copied ? 'Copied' : label} onclick={copy}>
  <span class="ash-mono">{value}</span><Svg name={copied ? 'check' : 'copy'} />
</button>
