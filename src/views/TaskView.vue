<script setup>
import { ref, computed } from 'vue'
import { Plus, Search, ListChecks, CalendarDays, ClipboardList } from '@lucide/vue'
import { state, now, today, removeItem } from '../store/study'
import { subjects, sortTasks, isOverdue } from '../utils/model'
import TaskRows from '../components/TaskRows.vue'
import TaskForm from '../components/TaskForm.vue'
import ConfirmBox from '../components/ConfirmBox.vue'

const query = ref('')
const filter = ref('全部')
const category = ref('')
const editing = ref(null)
const removing = ref(null)
const statusFilters = {
  '全部': () => true, '今天': t => t.date === today.value,
  '待完成': t => !t.done, '已完成': t => t.done, '已逾期': t => isOverdue(t, now.value)
}
const result = computed(() => sortTasks(state.tasks.filter(t =>
  statusFilters[filter.value](t) && (!category.value || t.subject === category.value) &&
  t.title.toLowerCase().includes(query.value.trim().toLowerCase())
)))
function reset() { query.value = ''; category.value = ''; filter.value = '全部' }
function remove() {
  removeItem('tasks', removing.value.id)
  removing.value = null
}
</script>

<template>
  <header class="page-head">
    <div><h1>任务管理</h1><p>按截止日期安排任务，完成一项就勾掉一项。</p></div>
    <button class="primary" @click="editing = {}"><Plus/>添加任务</button>
  </header>
  <section class="card padded">
    <div class="toolbar">
      <div class="tabs" aria-label="任务状态">
        <button v-for="(_, label) in statusFilters" :key="label" :aria-pressed="filter === label" @click="filter = label">{{ label }}</button>
      </div>
      <div class="filters">
        <label class="search"><Search/><input v-model="query" type="search" placeholder="搜索任务" aria-label="搜索任务" maxlength="60"></label>
        <select v-model="category" aria-label="按分类筛选">
          <option value="">全部分类</option><option v-for="s in subjects" :key="s">{{ s }}</option>
        </select>
      </div>
    </div>
    <div class="task-summary">
      <span><ListChecks/> 共 {{ result.length }} 项</span>
      <span><CalendarDays/> 按截止日期排序</span>
    </div>
    <TaskRows v-if="result.length" :items="result" @edit="editing = $event" @remove="removing = $event"/>
    <div v-else class="empty">
      <ClipboardList/><p>{{ state.tasks.length ? '没有符合条件的任务' : '还没有任务' }}</p>
      <button v-if="state.tasks.length" class="text-btn" @click="reset">清除筛选</button>
      <button v-else class="text-btn" @click="editing = {}">添加第一项任务</button>
    </div>
  </section>
  <TaskForm v-if="editing" :task="editing" @close="editing = null" @saved="reset"/>
  <ConfirmBox v-if="removing" title="删除任务" :text="'确定删除「' + removing.title + '」吗？已记录的专注时长会保留。'" @close="removing = null" @confirm="remove"/>
</template>
