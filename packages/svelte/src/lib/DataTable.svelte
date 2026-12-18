<script>
  import { selectionState, toggleKey, toggleAll, nextSort } from '@ashvin-ui/core';
  import { cx } from './internal.js';
  let {
    columns = [], rows = [], rowKey = 'id', sortKey = $bindable(''), sortDir = $bindable('asc'), selectable = false, selected = $bindable([]),
    clickableRows = false, emptyText = 'No rows match.', label = '', cell, onSort, onSelectionChange, onRowClick
  } = $props();
  const st = $derived(selectionState(rows, selected, rowKey));
  function select(next) { selected = next; onSelectionChange?.({ selected: next }); }
  function sort(key) { const s = nextSort(sortKey, sortDir, key); sortKey = s.key; sortDir = s.dir; onSort?.(s); }
  function rowClick(e, row) { if (clickableRows && !e.target.closest('button, a, input, label')) onRowClick?.({ row }); }
  const ariaSort = (c) => (c.sortable ? (sortKey === c.key ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none') : undefined);
</script>
<div class="ash-table-wrap">
  <table class="ash-table" aria-label={label || undefined}>
    <thead><tr>
      {#if selectable}<th class="ash-table__sel"><input type="checkbox" class="ash-check__box" aria-label="Select all rows" checked={st.all} indeterminate={st.some} onchange={() => select(toggleAll(rows, selected, rowKey))} /></th>{/if}
      {#each columns as c (c.key)}
        <th scope="col" style={c.width ? `width:${c.width}` : undefined} class={cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky') || undefined} aria-sort={ariaSort(c)}>
          {#if c.sortable}<button type="button" class={cx('ash-table__sort', sortKey === c.key && `is-${sortDir}`)} onclick={() => sort(c.key)}>{c.label}</button>{:else}{c.label}{/if}
        </th>
      {/each}
    </tr></thead>
    <tbody>
      {#if !rows.length}<tr class="ash-table__empty"><td colspan={columns.length + (selectable ? 1 : 0)}>{emptyText}</td></tr>{/if}
      {#each rows as r (r[rowKey])}
        <tr class={cx(selected.includes(r[rowKey]) && 'is-selected', clickableRows && 'is-clickable') || undefined} onclick={(e) => rowClick(e, r)}>
          {#if selectable}<td class="ash-table__sel"><input type="checkbox" class="ash-check__box" aria-label="Select row {r[rowKey]}" checked={selected.includes(r[rowKey])} onchange={() => select(toggleKey(selected, r[rowKey]))} /></td>{/if}
          {#each columns as c (c.key)}
            <td class={cx(c.align === 'end' && 'ash-table__num', c.sticky && 'ash-table__sticky', c.mono && 'ash-mono') || undefined}>{#if cell}{@render cell(r, c)}{:else}{r[c.key] ?? ''}{/if}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
