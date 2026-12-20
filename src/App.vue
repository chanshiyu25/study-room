<script setup>
import { computed, watchEffect, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { Check, PartyPopper } from '@lucide/vue'
import SiteNav from './components/SiteNav.vue'
import SiteFooter from './components/SiteFooter.vue'
import BaseDialog from './components/BaseDialog.vue'
import { state, saved, toast, finished, connectClock, displayTime, toggleTask } from './store/study'
import { duration } from './utils/dates'

const route = useRoute()
const linkedTask = computed(() => state.tasks.find(t => t.id === finished.value?.taskId))
function completeTask() {
  if (linkedTask.value && !linkedTask.value.done) toggleTask(linkedTask.value)
  finished.value = null
}
const stopClock = connectClock()
onUnmounted(stopClock)

const system = window.matchMedia("(prefers-color-scheme: dark)")
function syncTheme() {
  document.documentElement.classList.toggle("system-dark", state.settings.mode === "system" && system.matches)
}
system.addEventListener("change", syncTheme)
onUnmounted(() => system.removeEventListener("change", syncTheme))
watchEffect(() => {
  syncTheme()
  document.documentElement.dataset.mode = state.settings.mode
  document.documentElement.dataset.color = state.settings.color
  const prefix = state.timer ? displayTime.value + ' · ' : ''
  document.title = prefix + (route.name || '首页') + ' - 微光自习室'
})
</script>

<template>
  <SiteNav/>
  <div class="workspace">
    <p v-if="!saved" class="save-alert">当前浏览器无法保存或读取本地数据，请到个性设置里导出备份。</p>
    <main><RouterView/></main>
    <SiteFooter/>
  </div>
  <Transition name="toast"><div v-if="toast" class="toast" role="status"><Check/>{{ toast }}</div></Transition>
  <BaseDialog v-if="finished" title="专注已记录" @close="finished = null">
    <div class="congrats">
      <PartyPopper :size="38" />
      <h3>{{ finished.title }}</h3>
      <p>这次专注了 {{ duration(finished.seconds) }}，休息一下吧。</p>
    </div>
    <div class="actions">
      <button v-if="linkedTask && !linkedTask.done" class="muted-btn" @click="finished = null">稍后完成</button>
      <button v-if="linkedTask && !linkedTask.done" class="primary" @click="completeTask">标记任务完成</button>
      <button v-else class="primary" @click="finished = null">知道了</button>
    </div>
  </BaseDialog>
</template>
