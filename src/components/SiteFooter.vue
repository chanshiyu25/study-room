<script setup>
import { CircleCheck, TriangleAlert } from '@lucide/vue'
import { saved, today } from '../store/study'
</script>
<template>
  <footer class="site-footer">
    <RouterLink to="/">© {{ today.slice(0, 4) }} 微光自习室</RouterLink>
    <span v-if="saved"><CircleCheck size="16" class="ok" /> 已保存到本地</span>
    <span v-else class="error"><TriangleAlert size="16" /> 暂时无法保存，请导出备份</span>
  </footer>
</template>
