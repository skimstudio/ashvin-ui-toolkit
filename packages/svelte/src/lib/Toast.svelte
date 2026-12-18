<script>
  import { cx } from './internal.js';
  let { message, open = $bindable(false), duration = 3200, inline = false, onClose } = $props();
  $effect(() => {
    message;
    if (!open || !duration) return;
    const t = setTimeout(() => { open = false; onClose?.(); }, duration);
    return () => clearTimeout(t);
  });
</script>
<div class={cx('ash-toast', inline && 'ash-toast--inline', open && 'is-open')} role="status" aria-live="polite">{message}</div>
