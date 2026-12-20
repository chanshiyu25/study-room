<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, Play, Plus, ArrowRight, CalendarDays, Pencil, ClipboardList } from '@lucide/vue'
import TaskRows from '../components/TaskRows.vue'
import TaskForm from '../components/TaskForm.vue'
import ExamForm from '../components/ExamForm.vue'
import ProgressRing from '../components/ProgressRing.vue'
import { today, now, state, todaysTasks, todayProgress, todaySeconds, nextExam, startFocus } from '../store/study'
import { greeting, monthDay, weekName, dayDiff, duration } from '../utils/dates'

const router = useRouter()
const editing = ref(null)
const examOpen = ref(false)
const days = computed(() => nextExam.value ? dayDiff(today.value, nextExam.value.date) : 0)

function quickStart() {
  if (!state.timer) startFocus(5)
  router.push('/focus')
}
</script>
<template>
  <div class="home">
    <section class="hero">
      <div class="art desk" aria-hidden="true"></div>
      <div class="hero-content">
        <div class="hero-date"><Calendar/> {{ monthDay(today) }}<span>星期{{ weekName(today) }}</span></div>
        <h1>{{ greeting(new Date(now).getHours()) }}</h1>
        <p>{{ state.timer ? '你的专注计时还在这里。' : '先学五分钟，慢慢进入状态。' }}</p>
        <button class="primary hero-button" @click="quickStart"><Play fill="currentColor"/>{{ state.timer ? '返回专注' : '开始专注' }}</button>
      </div>
    </section>

    <div class="home-grid">
      <section class="card today-panel">
        <div class="between">
          <h2>今日任务</h2>
          <button class="soft-btn add-btn" @click="editing = {}"><Plus/>添加任务</button>
        </div>
        <TaskRows v-if="todaysTasks.length" compact :items="todaysTasks.slice(0, 4)" @edit="editing = $event"/>
        <div v-else class="empty">
          <ClipboardList/><p>今天还没安排任务</p>
          <button class="text-btn" @click="editing = {}">添加第一项任务</button>
        </div>
        <RouterLink class="text-btn view-all" to="/tasks">查看全部任务 <ArrowRight/></RouterLink>
      </section>

      <div class="home-side">
        <section class="card progress-panel">
          <h2>今日进度</h2>
          <div class="progress-body">
            <ProgressRing :percent="todayProgress.percent"/>
            <dl>
              <div><dt>已完成</dt><dd>{{ todayProgress.done }} / {{ todayProgress.count }} 项</dd></div>
              <div><dt>专注时长</dt><dd>{{ todaySeconds ? duration(todaySeconds) : '0 分钟' }}</dd></div>
            </dl>
          </div>
        </section>
        <button class="exam-panel" :aria-label="nextExam ? '编辑考试倒计时' : '添加考试倒计时'" @click="examOpen = true">
          <span class="art hills" aria-hidden="true"></span>
          <span class="exam-title"><CalendarDays/>考试倒计时 <Pencil class="exam-edit" :size="17"/></span>
          <template v-if="nextExam">
            <span class="exam-name" :title="nextExam.title">{{ nextExam.title }}</span>
            <span class="exam-count" v-if="days">还有 <strong>{{ days }}</strong> 天</span>
            <span class="exam-count" v-else>今天考试，加油！</span>
          </template>
          <span class="text-btn" v-else><Plus/>添加考试</span>
        </button>
      </div>
    </div>
    <TaskForm v-if="editing" :task="editing" @close="editing = null"/>
    <ExamForm v-if="examOpen" :exam="nextExam" @close="examOpen = false"/>
  </div>
</template>
