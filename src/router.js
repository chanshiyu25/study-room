import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import TaskView from './views/TaskView.vue'
import FocusView from './views/FocusView.vue'
import StatsView from './views/StatsView.vue'
import SettingsView from './views/SettingsView.vue'

export const pages = [
  { path: '/', name: '首页', component: HomeView },
  { path: '/tasks', name: '任务管理', component: TaskView },
  { path: '/focus', name: '专注学习', component: FocusView },
  { path: '/stats', name: '学习统计', component: StatsView },
  { path: '/settings', name: '个性设置', component: SettingsView }
]

export default createRouter({
  // 哈希路由可直接从本地文件打开，不需要配置服务端重写。
  history: createWebHashHistory(),
  routes: [...pages, { path: '/:pathMatch(.*)*', redirect: '/' }],
  scrollBehavior: () => ({ top: 0 })
})
