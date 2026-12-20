<script setup>
import { House, ListTodo, Timer, ChartColumn, Settings } from '@lucide/vue'
import { pages } from '../router'
import { state, displayTime, paused } from '../store/study'
const icons = [House, ListTodo, Timer, ChartColumn, Settings]
</script>

<template>
  <aside class="sidebar">
    <RouterLink class="brand" to="/" aria-label="微光自习室，返回首页">
      <svg viewBox="0 0 56 48" aria-hidden="true">
        <g stroke="#f5b84e" stroke-width="2.6" stroke-linecap="round">
          <path d="M28 4v4M13 10l3 3M43 10l-3 3M6 20l4 1M50 20l-4 1"/>
        </g>
        <path fill="#ffc760" d="M16 25a12 12 0 0 1 24 0l-12 8Z"/>
        <path fill="var(--brand)" d="M3 23q15 0 25 13Q38 23 53 23v6Q38 29 28 40 18 29 3 29Z"/>
        <path fill="var(--accent)" d="M3 32q14 0 25 10 11-10 25-10v6q-14 0-25 7-11-7-25-7Z"/>
      </svg>
      微光自习室
    </RouterLink>
    <nav aria-label="主导航">
      <RouterLink v-for="(page, i) in pages" :key="page.path" :to="page.path">
        <component :is="icons[i]" aria-hidden="true"/>
        <span>{{ page.name }}</span>
        <small v-if="page.path === '/focus' && state.timer" class="timer-chip">
          {{ paused ? '已暂停' : displayTime }}
        </small>
      </RouterLink>
    </nav>
    <div class="art books" aria-hidden="true"></div>
  </aside>
</template>
