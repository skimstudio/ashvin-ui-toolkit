<script>
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { value = $bindable(''), placeholder = 'Search', label = 'Search', grow = false, onInput } = $props();
</script>
<label class={cx('ash-search', grow && 'ash-search--grow')}><Svg name="search" />
  <input type="search" bind:value {placeholder} aria-label={label} oninput={() => onInput?.({ value })} />
</label>
