<script>
  import { initials } from '@ashvin-ui/core';
  import { cx } from './internal.js';
  let { name = '', variant = 'person', size = 'sm' } = $props();
  const text = $derived(variant === 'unassigned' ? 'Unassigned' : name);
</script>
<span class={cx('ash-avatar', size === 'md' && 'ash-avatar--md', variant !== 'person' && `ash-avatar--${variant}`)} role="img" aria-label={text} title={text}>{variant === 'unassigned' ? '' : initials(name)}</span>
