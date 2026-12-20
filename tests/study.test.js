import test from 'node:test'
import assert from 'node:assert/strict'
import { dayKey, dayDiff, shiftDay, countdown } from '../src/utils/dates.js'
import { progress, createData, parseBackup, removeSamples, isOverdue, sortTasks, focusByDay } from '../src/utils/model.js'
import { sessionFrom, remainingMs, togglePause } from '../src/utils/timer.js'

const today = '2026-12-19'
const start = new Date(today + 'T23:59:30').getTime()
const timer = { id: 't1', title: '习题', taskId: '', minutes: 5, remaining: 300000, endAt: start + 300000 }

test('跨年和闰日按本地日历计算', () => {
  assert.equal(shiftDay('2028-02-28', 1), '2028-02-29')
  assert.equal(shiftDay('2026-12-31', 1), '2027-01-01')
  assert.equal(dayDiff(today, '2026-12-25'), 6)
  assert.equal(dayKey(start), today)
})
test('空清单与示例数据的完成率', () => {
  assert.equal(progress([]).percent, 0)
  const data = createData(today)
  assert.deepEqual(progress(data.tasks.filter(t => t.date === today)), { count: 4, done: 2, percent: 50 })
  assert.equal(focusByDay(data.sessions, today), 85 * 60)
})
test('未完成任务优先，排序不修改原数组', () => {
  const tasks = createData(today).tasks.reverse()
  const copy = JSON.stringify(tasks)
  assert.equal(sortTasks(tasks)[0].title, '复习高等数学')
  assert.equal(JSON.stringify(tasks), copy)
})
test('精确到分钟，全天任务在次日才逾期', () => {
  const row = { date: today, time: '12:00', done: false }
  assert.ok(isOverdue(row, start))
  assert.ok(!isOverdue({ ...row, done: true }, start))
  assert.ok(!isOverdue({ ...row, time: '' }, start))
  assert.ok(isOverdue({ ...row, time: '' }, start + 31000))
})
test('只移除示例，保留自建任务和历史记录', () => {
  const data = createData(today)
  data.tasks.push({ ...data.tasks[0], id: 'manual', sample: false })
  data.sessions.push({ ...data.sessions[0], id: 'custom', sample: false })
  removeSamples(data)
  assert.equal(data.tasks[0].id, 'manual')
  assert.equal(data.sessions[0].id, 'custom')
  assert.equal(data.exams.length, 0)
})
test('暂停、跨页恢复与刷新不计入暂停时间', () => {
  const paused = togglePause(timer, start + 30000)
  assert.equal(remainingMs(paused, start + 90000), 270000)
  const resumed = togglePause(JSON.parse(JSON.stringify(paused)), start + 120000)
  assert.equal(remainingMs(resumed, start + 121000), 269000)
  assert.equal(sessionFrom(resumed, start + 130000).seconds, 40)
})
test('后台延迟和跨日完成只计目标时长，按实际到点的日期入账', () => {
  const record = sessionFrom(timer, start + 86400000)
  assert.equal(record.seconds, 300)
  assert.equal(record.end, timer.endAt)
  assert.equal(focusByDay([record], today), 0)
  assert.equal(focusByDay([record], shiftDay(today, 1)), 300)
})
test('不足一秒不入账，倒计时按秒向上取整', () => {
  assert.equal(sessionFrom(timer, start + 800), null)
  assert.equal(countdown(59999), '01:00')
  assert.equal(countdown(7200000), '120:00')
  assert.equal(countdown(-100), '00:00')
})
test('合法备份可往返，损坏备份、重复编号和非法日期被拒绝', () => {
  const data = createData(today)
  assert.deepEqual(parseBackup(JSON.stringify(data)), data)
  assert.throws(() => parseBackup('not json'))
  assert.throws(() => parseBackup('{"version":1}'))
  data.tasks.push(data.tasks[0])
  assert.throws(() => parseBackup(JSON.stringify(data)))
  data.tasks.pop()
  data.tasks[0].date = '2026-02-31'
  assert.throws(() => parseBackup(JSON.stringify(data)))
})
