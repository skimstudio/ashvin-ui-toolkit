<script>
  import { getContext } from 'svelte';
  import { cx } from './internal.js';
  let { value = $bindable(''), type = 'text', placeholder = '', mono = false, invalid = false, disabled = false, label = '', onInput, onChange, ...rest } = $props();
  const field = getContext('ash-field');
</script>
<input id={field?.id} {type} {value} {placeholder} {disabled} aria-label={label || undefined} aria-invalid={invalid || undefined}
  aria-describedby={field?.hasNote ? field.noteId : undefined} class={cx('ash-input', mono && 'ash-input--mono', invalid && 'is-invalid')}
  oninput={(e) => { value = e.currentTarget.value; onInput?.({ value }); }} onchange={(e) => onChange?.({ value: e.currentTarget.value })} {...rest} />
