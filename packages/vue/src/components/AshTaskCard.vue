<script setup lang="ts">
import { computed } from 'vue';
import type { Status } from '@ashvin-ui/core';
import type { MenuItem } from '../internal';
import AshStatusIcon from './AshStatusIcon.vue';
import AshSplitButton from './AshSplitButton.vue';
import AshButton from './AshButton.vue';
import AshMenu from './AshMenu.vue';
import AshAssigneePicker from './AshAssigneePicker.vue';
const props = withDefaults(defineProps<{ status?: Status; heading: string; reason?: string; meta?: string; action?: string; menu?: MenuItem[]; assignee?: string; people?: string[]; subtasks?: { status?: Status; text: string; action?: string }[] }>(),
  { status: 'idle', reason: '', meta: '', action: '', menu: () => [], assignee: undefined, people: () => [], subtasks: () => [] });
const emit = defineEmits<{ action: []; select: [detail: { value: string }]; assign: [detail: { name: string }]; subaction: [detail: { index: number }] }>();
const variant = computed(() => (props.status === 'you' || props.status === 'rej' ? 'primary' : 'secondary'));
const hasActions = computed(() => props.action || props.menu.length || props.assignee !== undefined);
</script>
<template>
  <article :class="`ash-task ash-task--${status}`">
    <AshStatusIcon :status="status" />
    <div class="ash-task__main">
      <h4 class="ash-task__title">{{ heading }}</h4>
      <p v-if="reason" class="ash-task__why">{{ reason }}</p>
      <p v-if="meta" class="ash-task__meta">{{ meta }}</p>
    </div>
    <div v-if="hasActions" class="ash-task__actions">
      <AshSplitButton v-if="action && menu.length" :label="action" :variant="variant" :items="menu" @action="emit('action')" @select="emit('select', $event)" />
      <AshButton v-else-if="action" size="sm" :variant="variant" @click="emit('action')">{{ action }}</AshButton>
      <AshMenu v-else-if="menu.length" align="end" :items="menu" @select="emit('select', $event)" />
      <AshAssigneePicker v-if="assignee !== undefined" :model-value="assignee" :people="people" @change="emit('assign', { name: $event.value })" />
    </div>
    <ul v-if="subtasks.length" class="ash-task__subs" :aria-label="`Sub-tasks of ${heading}`">
      <li v-for="(s, i) in subtasks" :key="i" class="ash-subtask">
        <AshStatusIcon :status="s.status || 'idle'" size="sm" />
        <span class="ash-subtask__text">{{ s.text }}</span>
        <button v-if="s.action" type="button" class="ash-btn ash-btn--secondary ash-btn--sm" @click="emit('subaction', { index: i })">{{ s.action }}</button>
      </li>
    </ul>
  </article>
</template>
