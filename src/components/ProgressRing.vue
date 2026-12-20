<script setup>
defineProps({ percent: Number })
</script>
<template>
  <div class="ring">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" class="track"/>
      <circle cx="60" cy="60" r="54" pathLength="100" :stroke-dasharray="percent + ' 100'" class="fill"/>
    </svg>
    <div class="ring-content"><slot>{{ percent }}%</slot></div>
  </div>
</template>
