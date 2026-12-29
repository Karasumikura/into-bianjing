<script setup>
import { computed } from 'vue'
const props = defineProps({ story: Object })
const tile = computed(() => Math.floor(props.story.x * 16))
const focus = computed(() => (props.story.x * 16 - tile.value) * 100 + '% ' + props.story.y * 100 + '%')
const base = import.meta.env.BASE_URL
</script>
<template>
  <img
    :src="base + 'art/tile-' + tile + '.webp'"
    :alt="story.title"
    :style="{ objectPosition: focus, '--focus': focus }"
    loading="lazy"
  />
</template>
