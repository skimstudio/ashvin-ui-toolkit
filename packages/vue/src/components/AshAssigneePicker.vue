<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { AshMenuPanel, usePopover, cx, type MenuItem } from '../internal';
import AshAvatar from './AshAvatar.vue';
const props = withDefaults(defineProps<{ modelValue?: string; people?: string[]; readonly?: boolean; showName?: boolean }>(), { modelValue: '', people: () => [], readonly: false, showName: false });
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [detail: { value: string }] }>();
const v = ref(props.modelValue);
watch(() => props.modelValue, (x) => (v.value = x));
const pop = usePopover();
const variant = computed(() => (!v.value ? 'unassigned' : v.value === 'Ashvin' ? 'ashvin' : 'person'));
const items = computed<MenuItem[]>(() => {
  const list: MenuItem[] = [{ heading: 'Assign to' }, ...props.people.map((p) => ({ label: p, value: p, selected: p === v.value }))];
  if (v.value) list.push({ separator: true }, { label: 'Unassign', value: '' });
  return list;
});
function pick(val: string) { pop.set(false); pop.trigger.value?.focus(); v.value = val; emit('update:modelValue', val); emit('change', { value: val }); }
</script>
<template>
  <span v-if="readonly" class="ash-assignee__name"><AshAvatar :name="v" :variant="variant" size="md" /><span v-if="showName">{{ v || 'Unassigned' }}</span></span>
  <div v-else :ref="(el) => (pop.root.value = el as HTMLElement)" :class="cx('ash-menu', 'ash-menu--end', pop.open.value && 'is-open')">
    <button :ref="(el) => (pop.trigger.value = el as HTMLElement)" type="button" :class="cx('ash-assignee', showName && 'ash-assignee__name')" aria-haspopup="menu"
      :aria-expanded="pop.open.value" :aria-label="`Owner: ${v || 'Unassigned'}. Change owner`" @click="pop.toggle()">
      <AshAvatar :name="v" :variant="variant" size="md" /><span v-if="showName">{{ v || 'Unassigned' }}</span>
    </button>
    <AshMenuPanel v-if="pop.open.value" :items="items" label="Assign to" @select="pick" />
  </div>
</template>
