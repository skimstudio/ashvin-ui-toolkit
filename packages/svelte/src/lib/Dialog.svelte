<script>
  import { tick } from 'svelte';
  import Svg from './Svg.svelte';
  import { cx } from './internal.js';
  let { open = $bindable(false), heading, context = '', note = '', width = 480, inline = false, footer, children, onClose } = $props();
  const id = `ash-dialog-${Math.random().toString(36).slice(2, 9)}`;
  let box = $state();
  $effect(() => {
    if (!open || inline) return;
    const returnTo = document.activeElement;
    tick().then(() => box?.focus());
    return () => returnTo?.focus?.();
  });
  function close() { open = false; onClose?.(); }
</script>
{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class={cx('ash-scrim', inline && 'ash-scrim--inline')} onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div bind:this={box} class="ash-dialog" role="dialog" aria-modal={!inline} aria-labelledby={id} tabindex="-1" style="--ash-dialog-width:{width}px"
      onkeydown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
      <div class="ash-dialog__head">
        <div class="ash-dialog__titles"><h2 {id}>{heading}</h2>{#if context}<p>{context}</p>{/if}</div>
        <button type="button" class="ash-dialog__close" aria-label="Close" onclick={close}><Svg name="close" /></button>
      </div>
      <div class="ash-dialog__body">{@render children?.()}</div>
      <div class="ash-dialog__foot">{#if note}<span class="ash-dialog__note">{note}</span>{/if}{@render footer?.()}</div>
    </div>
  </div>
{/if}
