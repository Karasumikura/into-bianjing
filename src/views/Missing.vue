<script setup>
defineProps({ message: { type: String, default: '404 · 未找到这个页面' } })
</script>
<template>
  <main class="empty-state">
    <h2>{{ message }}</h2>
    <RouterLink class="btn dark" to="/">返回首页</RouterLink>
  </main>
</template>
