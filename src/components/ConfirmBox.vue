<script setup>
import BaseDialog from './BaseDialog.vue'
defineProps({ title: String, text: String, action: { type: String, default: '确认删除' } })
defineEmits(['confirm', 'close'])
</script>
<template>
  <BaseDialog :title="title" @close="$emit('close')">
    <p class="explain">{{ text }}</p>
    <div class="actions">
      <button class="muted-btn" @click="$emit('close')">取消</button>
      <button class="danger-btn" @click="$emit('confirm')">{{ action }}</button>
    </div>
  </BaseDialog>
</template>
