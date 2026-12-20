<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Play, Pause, Square, BookOpen, Clock3, Timer, Check } from '@lucide/vue'
import ProgressRing from '../components/ProgressRing.vue'
import BaseDialog from '../components/BaseDialog.vue'
import { state, today, todaySeconds, paused, displayTime, timeLeft, startFocus, pauseOrResume, endFocus } from '../store/study'
import { sortTasks } from '../utils/model'
import { clock, countdown, duration, dayKey } from '../utils/dates'

const route = useRoute()
const selected = ref('5 分钟')
const minutes = ref(5)
const taskId = ref(state.tasks.find(t => t.id === route.query.task && !t.done)?.id || '')
const confirmEnd = ref(false)
const options = { '5 分钟': 5, '番茄钟': 25, '自定义': 45 }
const pending = computed(() => sortTasks(state.tasks.filter(t => !t.done)))
const valid = computed(() => Number.isInteger(minutes.value) && minutes.value >= 1 && minutes.value <= 120)
const percent = computed(() => state.timer ? 100 * (1 - timeLeft.value / (state.timer.minutes * 60000)) : 0)
const recent = computed(() => state.sessions.filter(s => dayKey(s.end) === today.value).sort((a, b) => b.end - a.end))
const prompt = computed(() => state.timer ? (paused.value ? '已暂停' : '专注中') : '准备开始')
watch(pending, list => {
  if (taskId.value && !list.some(task => task.id === taskId.value)) taskId.value = ''
})
function choose(label) {
  selected.value = label
  minutes.value = options[label]
}
watch(() => state.timer, active => {
  if (!active) {
    confirmEnd.value = false
    if (!pending.value.some(t => t.id === taskId.value)) taskId.value = ''
  }
})
function stop(save) {
  confirmEnd.value = false
  endFocus(save)
}
</script>

<template>
  <header class="page-head">
    <div><h1>专注学习</h1><p>一次只做一件事。切换页面后，计时会继续。</p></div>
  </header>
  <div class="focus-grid">
    <section class="card padded timer-panel">
      <div class="tabs" v-if="!state.timer">
        <button v-for="(_, label) in options" :key="label" :aria-pressed="selected === label" @click="choose(label)">{{ label }}</button>
      </div>
      <div v-else class="active-title"><BookOpen/>{{ state.timer.title }}</div>
      <div v-if="!state.timer && selected === '自定义'" class="custom-time">
        <label>专注时长<input type="number" v-model.number="minutes" min="1" max="120" step="1" aria-label="专注分钟数">分钟</label>
        <p class="error" v-if="!valid" role="alert">请输入 1 到 120 之间的整数。</p>
      </div>
      <ProgressRing :percent="percent">
        <strong>{{ state.timer ? displayTime : valid ? countdown(minutes * 60000) : '--:--' }}</strong>
        <span>{{ prompt }}</span>
      </ProgressRing>
      <label class="task-choice" v-if="!state.timer">
        关联任务
        <select v-model="taskId">
          <option value="">自由专注</option>
          <option v-for="t in pending" :key="t.id" :value="t.id">{{ t.title }}</option>
        </select>
      </label>
      <div v-else class="hint">本次目标 {{ state.timer.minutes }} 分钟</div>
      <div class="timer-actions">
        <button v-if="!state.timer" class="primary" :disabled="!valid" @click="startFocus(minutes, taskId)"><Play fill="currentColor"/>开始专注</button>
        <template v-else>
          <button class="primary" @click="pauseOrResume">
            <Play v-if="paused" fill="currentColor"/><Pause v-else fill="currentColor"/>{{ paused ? '继续' : '暂停' }}
          </button>
          <button class="muted-btn" @click="confirmEnd = true"><Square/>结束</button>
        </template>
      </div>
    </section>
    <div class="focus-side">
      <div class="study-scene"><div class="art desk" aria-hidden="true"></div></div>
      <section class="card padded">
        <h2>今日专注</h2>
        <p class="focus-total">{{ todaySeconds ? duration(todaySeconds) : '0 分钟' }}</p>
        <p class="hint">已记录 {{ recent.length }} 次专注</p>
        <ul v-if="recent.length" class="simple-rows">
          <li v-for="s in recent.slice(0, 3)" :key="s.id">
            <Clock3/><div><b>{{ s.title }}</b><small>{{ clock(s.end) }} 结束</small></div>
            <span>{{ duration(s.seconds) }}</span>
          </li>
        </ul>
        <div class="empty" v-else><Timer/><p>完成一次专注后，记录会出现在这里。</p></div>
        <RouterLink to="/stats" class="text-btn">查看学习统计 →</RouterLink>
      </section>
    </div>
  </div>
  <BaseDialog v-if="confirmEnd && state.timer" title="提前结束专注？" @close="confirmEnd = false">
    <p class="explain">可以保留已经专注的时间，也可以放弃这次记录。</p>
    <div class="actions">
      <button class="text-btn danger push-left" @click="stop(false)">放弃记录</button>
      <button class="muted-btn" @click="confirmEnd = false">返回</button>
      <button class="primary" @click="stop(true)"><Check/>结束并保存</button>
    </div>
  </BaseDialog>
</template>
