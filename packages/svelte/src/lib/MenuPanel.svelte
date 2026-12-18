<script>
  import { onMount } from 'svelte';
  import { cx } from './internal.js';
  let { items = [], label = '', onselect } = $props();
  let el = $state();
  onMount(() => el?.querySelector('[role="menuitem"]')?.focus());
  function onkeydown(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const all = [...el.querySelectorAll('[role="menuitem"]')];
    const i = all.indexOf(document.activeElement);
    all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
  }
</script>
<div class="ash-menu__panel" role="menu" tabindex="-1" aria-label={label || undefined} bind:this={el} {onkeydown}>
  {#each items as it, i (i)}
    {#if it.separator}<hr class="ash-menu__sep" />
    {:else if it.heading}<div class="ash-menu__heading" role="presentation">{it.heading}</div>
    {:else}
      <button type="button" role="menuitem" class={cx('ash-menu__item', it.selected && 'is-selected', it.danger && 'is-danger')}
        aria-current={it.selected ? 'true' : undefined} onclick={() => onselect?.(it.value ?? '')}>
        <span class="ash-menu__label">{it.label}</span>{#if it.hint != null && it.hint !== ''}<span class="ash-menu__hint">{it.hint}</span>{/if}
      </button>
    {/if}
  {/each}
</div>
