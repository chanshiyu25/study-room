<script setup>
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, Clock3, ListChecks, Timer, Trash2, ChartColumn } from '@lucide/vue'
import { state, today, removeItem } from '../store/study'
import { progress, focusByDay } from '../utils/model'
import { shiftDay, monthDay, weekName, dayKey, duration, clock } from '../utils/dates'
import ConfirmBox from '../components/ConfirmBox.vue'

const offset = ref(0)
const chosen = ref('')
const removing = ref(null)
const end = computed(() => shiftDay(today.value, -7 * offset.value))
const start = computed(() => shiftDay(end.value, -6))
const sessions = computed(() => state.sessions.filter(s => dayKey(s.end) >= start.value && dayKey(s.end) <= end.value))
const summary = computed(() => progress(state.tasks.filter(t => t.date >= start.value && t.date <= end.value)))
const chart = computed(() => Array.from({ length: 7 }, (_, i) => {
  const date = shiftDay(start.value, i)
  return { date, seconds: focusByDay(sessions.value, date) }
}))
const max = computed(() => Math.max(60, ...chart.value.map(d => d.seconds)))
const total = computed(() => chart.value.reduce((sum, d) => sum + d.seconds, 0))
const details = computed(() => sessions.value.filter(s => !chosen.value || dayKey(s.end) === chosen.value)
  .sort((a, b) => b.end - a.end))
function shift(step) {
  offset.value = Math.max(0, offset.value + step)
  chosen.value = ''
}
function remove() {
  removeItem('sessions', removing.value.id)
  removing.value = null
}
</script>

<template>
  <header class="page-head stats-head">
    <div><h1>学习统计</h1><p>按任务的截止日期、专注结束的日期统计。</p></div>
    <div class="week-select">
      <button class="icon-btn" aria-label="上七天" @click="shift(1)"><ChevronLeft/></button>
      <span>{{ start.replaceAll('-', '.') }} — {{ end.slice(5).replace('-', '.') }}</span>
      <button class="icon-btn" aria-label="下七天" :disabled="!offset" @click="shift(-1)"><ChevronRight/></button>
      <button class="text-btn" v-if="offset" @click="shift(-offset)">回到最近</button>
    </div>
  </header>
  <div class="metrics">
    <section class="card"><span><Clock3/>专注时长</span><strong>{{ total ? duration(total) : '0 分钟' }}</strong></section>
    <section class="card"><span><Timer/>专注次数</span><strong>{{ sessions.length }} 次</strong></section>
    <section class="card"><span><ListChecks/>任务完成率</span><strong>{{ summary.percent }}% <small>{{ summary.done }} / {{ summary.count }} 项</small></strong></section>
  </div>
  <section class="card padded chart-panel">
    <div class="between"><h2>每日专注时长</h2><span class="hint">单位为分钟</span></div>
    <div class="chart">
      <button v-for="day in chart" :key="day.date" :aria-pressed="chosen === day.date"
              :aria-label="monthDay(day.date) + ' ' + duration(day.seconds)"
              :title="monthDay(day.date) + ' · ' + duration(day.seconds)"
              @click="chosen = chosen === day.date ? '' : day.date">
        <span class="bar-space">
          <span class="bar" :style="{height: day.seconds * 100 / max + '%'}">
            <b>{{ day.seconds && day.seconds < 60 ? '＜1' : Math.floor(day.seconds / 60) }}</b>
          </span>
        </span>
        <span class="x-label">{{ day.date === today ? '今天' : '周' + weekName(day.date) }}<small>{{ day.date.slice(5).replace('-', '/') }}</small></span>
      </button>
    </div>
    <p class="hint">点选上面的日期，可以查看当天的专注记录。</p>
  </section>
  <section class="card padded records">
    <div class="between">
      <h2>{{ chosen ? monthDay(chosen) : '' }}专注记录</h2>
      <button class="text-btn" v-if="chosen" @click="chosen = ''">查看这七天</button>
    </div>
    <ul v-if="details.length" class="simple-rows">
      <li v-for="s in details" :key="s.id">
        <Clock3/><div><b>{{ s.title }}</b><small>{{ monthDay(dayKey(s.end)) }} {{ clock(s.end) }} 结束{{ s.sample ? '（示例）' : '' }}</small></div>
        <span>{{ duration(s.seconds) }}</span>
        <button class="icon-btn danger" aria-label="删除专注记录" @click="removing = s"><Trash2/></button>
      </li>
    </ul>
    <div v-else class="empty"><ChartColumn/><p>这段时间没有专注记录</p><RouterLink to="/focus" class="text-btn">去专注 →</RouterLink></div>
  </section>
  <ConfirmBox v-if="removing" title="删除专注记录" :text="'确认删除「' + removing.title + '」的这次记录吗？统计数据会同步更新。'" @confirm="remove" @close="removing = null"/>
</template>
