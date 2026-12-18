<script>
  import StatusIcon from './StatusIcon.svelte';
  import SplitButton from './SplitButton.svelte';
  import Button from './Button.svelte';
  import Menu from './Menu.svelte';
  import AssigneePicker from './AssigneePicker.svelte';
  let { status = 'idle', heading, reason = '', meta = '', action = '', menu = [], assignee = undefined, people = [], subtasks = [], onAction, onSelect, onAssign, onSubaction } = $props();
  const variant = $derived(status === 'you' || status === 'rej' ? 'primary' : 'secondary');
</script>
<article class="ash-task ash-task--{status}">
  <StatusIcon {status} />
  <div class="ash-task__main">
    <h4 class="ash-task__title">{heading}</h4>
    {#if reason}<p class="ash-task__why">{reason}</p>{/if}
    {#if meta}<p class="ash-task__meta">{meta}</p>{/if}
  </div>
  {#if action || menu.length || assignee !== undefined}
    <div class="ash-task__actions">
      {#if action && menu.length}<SplitButton label={action} {variant} items={menu} {onAction} {onSelect} />
      {:else if action}<Button size="sm" {variant} onclick={() => onAction?.()}>{action}</Button>
      {:else if menu.length}<Menu align="end" items={menu} {onSelect} />{/if}
      {#if assignee !== undefined}<AssigneePicker value={assignee} {people} onChange={({ value }) => onAssign?.({ name: value })} />{/if}
    </div>
  {/if}
  {#if subtasks.length}
    <ul class="ash-task__subs" aria-label="Sub-tasks of {heading}">
      {#each subtasks as s, i (i)}
        <li class="ash-subtask">
          <StatusIcon status={s.status || 'idle'} size="sm" />
          <span class="ash-subtask__text">{s.text}</span>
          {#if s.action}<button type="button" class="ash-btn ash-btn--secondary ash-btn--sm" onclick={() => onSubaction?.({ index: i })}>{s.action}</button>{/if}
        </li>
      {/each}
    </ul>
  {/if}
</article>
