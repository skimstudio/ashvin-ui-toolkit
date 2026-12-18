<script>
  import MenuPanel from './MenuPanel.svelte';
  import Avatar from './Avatar.svelte';
  import { cx, dismiss } from './internal.js';
  let { value = $bindable(''), people = [], readonly = false, showName = false, onChange } = $props();
  let open = $state(false);
  let btn = $state();
  const variant = $derived(!value ? 'unassigned' : value === 'Ashvin' ? 'ashvin' : 'person');
  const items = $derived([{ heading: 'Assign to' }, ...people.map((p) => ({ label: p, value: p, selected: p === value })), ...(value ? [{ separator: true }, { label: 'Unassign', value: '' }] : [])]);
  function pick(v) { open = false; btn?.focus(); value = v; onChange?.({ value: v }); }
</script>
{#if readonly}
  <span class="ash-assignee__name"><Avatar name={value} {variant} size="md" />{#if showName}<span>{value || 'Unassigned'}</span>{/if}</span>
{:else}
  <div class={cx('ash-menu', 'ash-menu--end', open && 'is-open')} use:dismiss={{ open, close: () => (open = false) }}>
    <button bind:this={btn} type="button" class={cx('ash-assignee', showName && 'ash-assignee__name')} aria-haspopup="menu" aria-expanded={open}
      aria-label="Owner: {value || 'Unassigned'}. Change owner" onclick={() => (open = !open)}>
      <Avatar name={value} {variant} size="md" />{#if showName}<span>{value || 'Unassigned'}</span>{/if}
    </button>
    {#if open}<MenuPanel {items} label="Assign to" onselect={pick} />{/if}
  </div>
{/if}
