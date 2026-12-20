<script setup>
import { Check, Clock3, Pencil, Trash2, Timer } from '@lucide/vue'
import { toggleTask, now, today, state } from '../store/study'
import { isOverdue } from '../utils/model'
import { monthDay } from '../utils/dates'
defineProps({ items: Array, compact: Boolean })
defineEmits(['edit', 'remove'])
function dateLabel(date) {
  if (date === today.value) return '今天'
  return (date.slice(0, 4) === today.value.slice(0, 4) ? '' : date.slice(0, 4) + '年') + monthDay(date)
}
</script>
<template>
  <ul class="tasks" :class="{ compact }">
    <li v-for="task in items" :key="task.id" :class="{ checked: task.done }">
      <button class="circle-check" role="checkbox" :aria-checked="task.done" :aria-label="task.title" @click="toggleTask(task)">
        <Check v-if="task.done" :stroke-width="3" aria-hidden="true"/>
      </button>
      <div class="task-main">
        <button class="task-title" :title="task.title" @click="$emit('edit', task)">{{ task.title }}</button>
        <div v-if="!compact" class="tag-row">
          <span>{{ task.subject }}</span>
          <span :class="{ high: task.priority === '高' }">{{ task.priority }}优先级</span>
          <span v-if="isOverdue(task, now)" class="danger">已逾期</span>
        </div>
      </div>
      <div class="row-time">
        <Clock3 v-if="compact" :size="18"/>
        <span v-else>{{ dateLabel(task.date) }}</span>
        {{ task.time || '全天' }}
      </div>
      <div v-if="!compact" class="tools">
        <RouterLink v-if="!task.done && !state.timer" class="icon-btn" title="关联专注" :aria-label="'关联专注 ' + task.title" :to="{ path: '/focus', query: { task: task.id } }"><Timer/></RouterLink>
        <button class="icon-btn" title="编辑任务" :aria-label="'编辑 ' + task.title" @click="$emit('edit', task)"><Pencil/></button>
        <button class="icon-btn danger" title="删除任务" :aria-label="'删除 ' + task.title" @click="$emit('remove', task)"><Trash2/></button>
      </div>
    </li>
  </ul>
</template>
