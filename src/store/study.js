import { computed, reactive, ref, watch } from 'vue'
import { dayKey, countdown } from '../utils/dates'
import { createData, parseBackup, uid, focusByDay, progress, sortTasks } from '../utils/model'
import { remainingMs, togglePause, sessionFrom } from '../utils/timer'

const KEY = 'weiguang.study.v1'
export const now = ref(Date.now())
export const today = computed(() => dayKey(now.value))
export const saved = ref(true)
export const toast = ref('')
export const finished = ref(null)
let toastHandle, unreadable = false

export function notify(text) {
  toast.value = text
  clearTimeout(toastHandle)
  toastHandle = setTimeout(() => { toast.value = '' }, 2800)
}

function initialData() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === null ? createData(today.value) : parseBackup(raw)
  } catch {
    // 保留无法识别的原数据，不让空列表静默覆盖它。
    unreadable = true
    saved.value = false
    return createData(today.value, false)
  }
}

export const state = reactive(initialData())
function persist() {
  if (unreadable) return
  try {
    const raw = JSON.stringify(state)
    if (raw !== localStorage.getItem(KEY)) localStorage.setItem(KEY, raw)
    saved.value = true
  } catch {
    saved.value = false
  }
}
watch(state, persist, { deep: true, immediate: true })

export function replaceData(next) {
  unreadable = false
  finished.value = null
  Object.assign(state, next)
  persist()
}
window.addEventListener('storage', event => {
  if (event.key !== KEY || !event.newValue) return
  try {
    const latest = localStorage.getItem(KEY)
    if (latest && latest !== JSON.stringify(state)) Object.assign(state, parseBackup(latest))
  } catch { saved.value = false }
})

export const todaysTasks = computed(() => sortTasks(state.tasks.filter(t => t.date === today.value)))
export const todayProgress = computed(() => progress(todaysTasks.value))
export const todaySeconds = computed(() => focusByDay(state.sessions, today.value))
export const sortedExams = computed(() => [...state.exams].sort((a, b) => a.date.localeCompare(b.date)))
export const nextExam = computed(() => sortedExams.value.find(e => e.date >= today.value))
export const timeLeft = computed(() => remainingMs(state.timer, now.value))
export const displayTime = computed(() => countdown(timeLeft.value))
export const paused = computed(() => state.timer?.endAt === 0)

export function saveItem(key, item) {
  const list = state[key]
  const index = list.findIndex(row => row.id === item.id)
  const updated = { ...item, sample: false }
  if (index < 0) list.push({ ...updated, id: uid() })
  else list.splice(index, 1, updated)
  notify(index < 0 ? '已添加「' + item.title + '」' : '修改已保存')
}
export function toggleTask(item) {
  item.done = !item.done
  notify(item.done ? '任务已完成，辛苦啦！' : '已恢复为待完成')
}
export function removeItem(key, id) {
  state[key] = state[key].filter(item => item.id !== id)
  notify('已删除')
}

// 全应用仅保留一个专注时钟，页面切换不会启动第二个倒计时。
export function startFocus(minutes, taskId = '') {
  if (state.timer || !Number.isInteger(minutes) || minutes < 1 || minutes > 120) return
  const task = state.tasks.find(t => t.id === taskId)
  now.value = Date.now()
  state.timer = {
    id: uid(), minutes, taskId, title: task?.title || '自由专注',
    endAt: now.value + minutes * 60000, remaining: minutes * 60000
  }
}
export function pauseOrResume() {
  tick()
  if (state.timer) state.timer = togglePause(state.timer, now.value)
}
export function endFocus(record = true) {
  const active = state.timer
  if (!active) return
  const session = sessionFrom(active, Date.now())
  if (record && session && !state.sessions.some(s => s.id === active.id)) {
    state.sessions.push(session)
    finished.value = { ...session, taskId: active.taskId }
  } else if (!session) notify('不足 1 秒，未计入专注记录')
  else notify('本次专注已放弃')
  state.timer = null
}
function tick() {
  now.value = Date.now()
  if (state.timer?.endAt && state.timer.endAt <= now.value) endFocus()
}
export function connectClock() {
  tick()
  const handle = setInterval(tick, 500)
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)
  return () => {
    clearInterval(handle)
    document.removeEventListener('visibilitychange', tick)
    window.removeEventListener('pageshow', tick)
  }
}
