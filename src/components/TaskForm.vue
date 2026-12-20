<script setup>
import { reactive, ref } from 'vue'
import BaseDialog from './BaseDialog.vue'
import { subjects, levels } from '../utils/model'
import { today, saveItem } from '../store/study'

const props = defineProps({ task: Object })
const emit = defineEmits(['close', 'saved'])
// 仅修改副本。关闭窗口或按 Esc 时，不会改变原任务。
const form = reactive({
  title: '', date: today.value, time: '18:00', subject: '专业课',
  priority: '中', done: false, ...props.task
})
const error = ref('')
function submit() {
  const title = form.title.trim()
  if (!title) { error.value = '请输入任务名称，不能只填空格。'; return }
  if (!form.date || form.date.length !== 10) { error.value = '请选择有效日期。'; return }
  saveItem('tasks', { ...form, title })
  emit('saved')
  emit('close')
}
</script>

<template>
  <BaseDialog :title="form.id ? '编辑任务' : '添加任务'" @close="$emit('close')">
    <form @submit.prevent="submit">
      <label>任务名称<input v-model="form.title" data-focus placeholder="例如，复习高等数学" maxlength="60" @input="error = ''"></label>
      <div class="form-row">
        <label>截止日期<input type="date" v-model="form.date" required max="9999-12-31" min="0001-01-01"></label>
        <label>时间（选填）<input type="time" v-model="form.time"></label>
      </div>
      <div class="form-row">
        <label>任务分类<select v-model="form.subject"><option v-for="s in subjects" :key="s">{{ s }}</option></select></label>
        <label>优先级<select v-model="form.priority"><option v-for="p in levels" :key="p">{{ p }}</option></select></label>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="actions">
        <button type="button" class="muted-btn" @click="$emit('close')">取消</button>
        <button type="submit" class="primary">{{ form.id ? '保存修改' : '添加任务' }}</button>
      </div>
    </form>
  </BaseDialog>
</template>
