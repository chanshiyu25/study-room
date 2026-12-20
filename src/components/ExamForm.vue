<script setup>
import { reactive, ref } from 'vue'
import { Trash2 } from '@lucide/vue'
import BaseDialog from './BaseDialog.vue'
import { today, saveItem, removeItem } from '../store/study'
import { shiftDay } from '../utils/dates'
const props = defineProps({ exam: Object })
const emit = defineEmits(['close'])
const form = reactive({ title: '', date: shiftDay(today.value, 7), ...props.exam })
const error = ref('')
const deleting = ref(false)
function submit() {
  const title = form.title.trim()
  if (!title) { error.value = '请填写考试名称。'; return }
  if (form.date.length !== 10 || form.date < today.value) { error.value = '考试日期不能早于今天。'; return }
  saveItem('exams', { ...form, title })
  emit('close')
}
function remove() {
  removeItem('exams', form.id)
  emit('close')
}
</script>
<template>
  <BaseDialog :title="deleting ? '删除考试' : form.id ? '编辑考试' : '添加考试'" @close="$emit('close')">
    <template v-if="deleting">
      <p class="explain">确认删除「{{ form.title }}」的考试倒计时吗？</p>
      <div class="actions">
        <button class="muted-btn" @click="deleting = false">取消</button>
        <button class="danger-btn" @click="remove">确认删除</button>
      </div>
    </template>
    <form v-else @submit.prevent="submit">
      <label>考试名称<input v-model="form.title" data-focus placeholder="例如，高等数学" maxlength="24" @input="error = ''"></label>
      <label>考试日期<input v-model="form.date" type="date" :min="today" max="9999-12-31" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p class="hint">首页会显示最近一场考试。可以在个性设置里管理全部考试。</p>
      <div class="actions">
        <button v-if="form.id" type="button" class="icon-btn danger push-left" aria-label="删除考试" @click="deleting = true"><Trash2/></button>
        <button type="button" class="muted-btn" @click="$emit('close')">取消</button>
        <button class="primary" type="submit">保存考试</button>
      </div>
    </form>
  </BaseDialog>
</template>
