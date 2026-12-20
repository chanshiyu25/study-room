<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { X } from '@lucide/vue'
defineProps({ title: String })
defineEmits(['close'])
const dialog = ref(null)
onMounted(() => {
  dialog.value.showModal()
  dialog.value.querySelector('[data-focus]')?.focus()
})
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" :aria-label="title" @cancel.prevent="$emit('close')">
    <div class="dialog-head">
      <h2>{{ title }}</h2>
      <button class="icon-btn" aria-label="关闭" type="button" @click="$emit('close')"><X/></button>
    </div>
    <slot/>
  </dialog>
</template>
