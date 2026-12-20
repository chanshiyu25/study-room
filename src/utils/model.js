import { dayKey, shiftDay } from './dates.js'

export const subjects = ['数学', '英语', '专业课', '物理', '其他']
export const levels = ['高', '中', '低']
export const colors = ['violet', 'blue', 'green']
export const modes = ['light', 'dark', 'system']
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10)

// 首次访问放入可移除的演示数据。用户后续添加的内容不带 sample 标记。
export function createData(today, demo = true) {
  const data = {
    version: 1, tasks: [], exams: [], sessions: [], timer: null,
    settings: { mode: 'light', color: 'violet' }
  }
  if (!demo) return data
  data.tasks = [
    ['复习高等数学', '数学', '15:00', '高', false, 0],
    ['整理英语笔记', '英语', '17:00', '中', false, 0],
    ['完成物理习题', '物理', '13:30', '中', true, 0],
    ['背诵英语单词', '英语', '10:00', '低', true, 0],
    ['整理 Vue 组件笔记', '专业课', '14:00', '中', false, 1]
  ].map(([title, subject, time, priority, done, step]) => ({
    id: uid(), title, subject, time, priority, done, date: shiftDay(today, step), sample: true
  }))
  data.exams.push({ id: uid(), title: '高等数学', date: shiftDay(today, 6), sample: true })
  const samples = ['复习高等数学', '英语阅读', '物理习题', 'Web 前端开发']
  const minutes = [25, 50, 0, 45, 30, 55, 25, 35, 25]
  const times = ['08:30', '09:30', '10:30']
  minutes.forEach((m, i) => {
    if (!m) return
    const date = shiftDay(today, Math.min(i - 6, 0))
    const end = new Date(date + 'T' + (times[i - 6] || '15:30')).getTime()
    data.sessions.push({ id: uid(), title: samples[i % 4], end, seconds: m * 60, sample: true })
  })
  return data
}

export function isOverdue(task, current) {
  // 未填写时间时，截止日的整天都有效。
  const deadline = new Date(task.date + 'T' + (task.time || '23:59') + ':59.999')
  return !task.done && current > deadline.getTime()
}

export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done)
    const byDate = a.date.localeCompare(b.date)
    const byTime = (a.time || '24:00').localeCompare(b.time || '24:00')
    return byDate || (a.done ? -byTime : byTime) || levels.indexOf(a.priority) - levels.indexOf(b.priority)
  })
}
export function progress(tasks) {
  const count = tasks.length
  const done = tasks.filter(t => t.done).length
  return { count, done, percent: count ? Math.round(done * 100 / count) : 0 }
}
export function focusByDay(sessions, key) {
  return sessions.reduce((sum, s) => sum + (dayKey(s.end) === key ? s.seconds : 0), 0)
}
export function removeSamples(data) {
  for (const key of ['tasks', 'sessions', 'exams']) {
    data[key] = data[key].filter(item => !item.sample)
  }
}

// 导入先在临时对象上校验所有字段，遇到错误不改动当前数据。
const validDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  dayKey(date + 'T12:00:00') === date
const validText = (value, max) => typeof value === 'string' && value.trim() && value.length <= max
const validList = (list, check) => Array.isArray(list) && list.every(row =>
  row && validText(row.id, 80) && validText(row.title, 60) &&
  (row.sample === undefined || typeof row.sample === 'boolean') && check(row)
) && new Set(list.map(row => row.id)).size === list.length

export function parseBackup(raw) {
  const data = JSON.parse(raw)
  const timer = data?.timer
  const validTimer = timer === null || (timer &&
    validText(timer.id, 80) && validText(timer.title, 60) && typeof timer.taskId === 'string' &&
    Number.isInteger(timer.minutes) && timer.minutes >= 1 && timer.minutes <= 120 &&
    Number.isInteger(timer.remaining) && timer.remaining > 0 && timer.remaining <= timer.minutes * 60000 &&
    Number.isSafeInteger(timer.endAt) && timer.endAt >= 0 && timer.endAt < 8640000000000000)
  if (data?.version !== 1 || !validTimer ||
      !colors.includes(data.settings?.color) || !modes.includes(data.settings?.mode) ||
      !validList(data.tasks, t => validDate(t.date) && subjects.includes(t.subject) &&
        levels.includes(t.priority) && typeof t.done === 'boolean' && typeof t.time === 'string' &&
        (!t.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time))) ||
      !validList(data.exams, e => validDate(e.date) && e.title.length <= 24) ||
      !validList(data.sessions, s => Number.isSafeInteger(s.end) && s.end > 0 &&
        s.end < 8640000000000000 && Number.isInteger(s.seconds) && s.seconds > 0 && s.seconds <= 7200)) {
    throw new Error('备份内容不符合格式要求')
  }
  return data
}
