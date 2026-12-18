<script>
  import { cx } from './internal.js';
  let { label = 'New activity', hang = false } = $props();
</script>
<span class={cx('ash-dot', hang && 'ash-dot--hang')} role="img" aria-label={label} title={label}></span>
