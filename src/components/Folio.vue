<script setup>
defineProps({ title: String })
</script>
<template>
  <main class="folio section-wrap page-entrance">
    <div class="folio-head">
      <h1>{{ title }}</h1>
      <div class="study-actions"><slot name="actions" /></div>
    </div>
    <slot />
  </main>
</template>
