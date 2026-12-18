<script>
  import { cx } from './internal.js';
  let { value, tone = 'neutral', solid = false } = $props();
</script>
<span class={cx('ash-count', `ash-count--${tone}`, solid && 'ash-count--solid')}>{value}</span>
