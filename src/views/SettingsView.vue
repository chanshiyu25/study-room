<script setup>
import { ref, computed } from 'vue'
import { Sun, Moon, Monitor, Check, CalendarDays, Pencil, Plus, Download, Upload, Trash2, Eraser, Palette, Database } from '@lucide/vue'
import { state, notify, today, sortedExams, replaceData } from '../store/study'
import { createData, parseBackup, removeSamples } from '../utils/model'
import { dayDiff } from '../utils/dates'
import ExamForm from '../components/ExamForm.vue'
import ConfirmBox from '../components/ConfirmBox.vue'

const modes = [
  { id: 'light', label: '浅色', icon: Sun },
  { id: 'dark', label: '深色', icon: Moon },
  { id: 'system', label: '跟随系统', icon: Monitor }
]
const colors = { violet: '鸢尾紫', blue: '晴空蓝', green: '松叶绿' }
const exam = ref(null)
const input = ref(null)
const pending = ref('')
const message = ref('')
const hasSamples = computed(() => ['tasks', 'sessions', 'exams'].some(key => state[key].some(row => row.sample)))
const actions = {
  samples: ['移除示例数据', '只移除初次打开时附带的任务、考试和专注记录。自己添加的内容会保留。', '确认移除'],
  import: ['导入备份', '导入会替换当前数据和外观设置。建议先导出一份当前备份。', '确认导入'],
  clear: ['清空学习数据', '将删除全部任务、考试和专注记录。此操作无法撤销，外观设置会保留。', '确认清空']
}
let nextData
function exportData() {
  const snapshot = { ...state, timer: null }
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '微光自习室备份-' + today.value + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
async function selectFile(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  message.value = ''
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error()
    nextData = parseBackup(await file.text())
    nextData.timer = null
    pending.value = 'import'
  } catch {
    message.value = '无法读取这份备份，请选择微光自习室导出的 JSON 文件（不超过 5 MB）。'
  }
}
function confirm() {
  if (state.timer && pending.value !== 'samples') {
    message.value = '请先结束专注，再更换学习数据。'
  } else if (pending.value === 'samples') {
    removeSamples(state)
    notify('示例数据已移除')
  } else if (pending.value === 'clear') {
    replaceData({ ...createData(today.value, false), settings: { ...state.settings } })
    notify('学习数据已清空')
  } else if (pending.value === 'import') {
    replaceData(nextData)
    notify('备份已导入')
  }
  pending.value = ''
}
</script>

<template>
  <header class="page-head"><div><h1>个性设置</h1><p>调整自习室的外观，管理考试和本地数据。</p></div></header>
  <div class="settings-grid">
    <section class="card padded">
      <h2><Palette/>界面外观</h2>
      <h3>显示模式</h3>
      <div class="choices">
        <button v-for="mode in modes" :key="mode.id" :aria-pressed="state.settings.mode === mode.id" @click="state.settings.mode = mode.id">
          <component :is="mode.icon"/>{{ mode.label }}
        </button>
      </div>
      <h3>主题颜色</h3>
      <div class="choices">
        <button v-for="(label, id) in colors" :key="id" :aria-pressed="state.settings.color === id" @click="state.settings.color = id">
          <span class="swatch" :class="id"><Check v-if="state.settings.color === id"/></span>{{ label }}
        </button>
      </div>
    </section>

    <section class="card padded">
      <div class="between"><h2><CalendarDays/>考试管理</h2><button class="soft-btn" @click="exam = {}"><Plus/>添加考试</button></div>
      <p class="hint">首页自动展示时间最近的未结束考试。</p>
      <ul v-if="sortedExams.length" class="simple-rows">
        <li v-for="item in sortedExams" :key="item.id">
          <div><b>{{ item.title }}</b><small>{{ item.date }}</small></div>
          <span>{{ item.date > today ? '还有 ' + dayDiff(today, item.date) + ' 天' : item.date === today ? '今天' : '已结束' }}</span>
          <button class="icon-btn" :aria-label="'编辑考试 ' + item.title" @click="exam = item"><Pencil/></button>
        </li>
      </ul>
      <div v-else class="empty"><CalendarDays/><p>还没有考试安排</p></div>
    </section>

    <section class="card padded storage">
      <h2><Database/>数据管理</h2>
      <p class="explain">数据只保存在当前浏览器中。换设备、移动离线文件或清理浏览器前，请先导出备份。进行中的计时不包含在备份里。</p>
      <div class="storage-actions">
        <button class="primary" @click="exportData"><Download/>导出备份</button>
        <button class="muted-btn" :disabled="!!state.timer" @click="input.click()"><Upload/>导入备份</button>
        <input ref="input" type="file" aria-label="选择备份文件" accept=".json,application/json" hidden @change="selectFile">
        <button class="muted-btn" v-if="hasSamples" @click="pending = 'samples'"><Eraser/>移除示例数据</button>
        <button class="muted-btn danger" :disabled="!!state.timer" @click="pending = 'clear'"><Trash2/>清空学习数据</button>
      </div>
      <p v-if="state.timer" class="hint">请先结束专注，再导入或清空数据。</p>
      <p v-if="message" class="error" role="alert">{{ message }}</p>
      <p v-if="hasSamples" class="hint">初始任务、考试和专注记录仅供演示，移除示例不会影响你新建的内容。</p>
    </section>
  </div>
  <ExamForm v-if="exam" :exam="exam" @close="exam = null"/>
  <ConfirmBox v-if="pending" :title="actions[pending][0]" :text="actions[pending][1]" :action="actions[pending][2]" @close="pending = ''" @confirm="confirm"/>
</template>
