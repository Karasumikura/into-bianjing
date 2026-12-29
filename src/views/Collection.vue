<script setup>
import { computed } from 'vue'
import { useMuseum } from '../store'
import { hotspots } from '../data'
import StoryCards from '../components/StoryCards.vue'
import Folio from '../components/Folio.vue'
const museum = useMuseum()
const collection = computed(() => hotspots.filter((h) => museum.favorites.includes(h.id)))
const base = import.meta.env.BASE_URL
</script>
<template>
  <Folio title="我的藏阁">
    <template #actions>
      <span>已藏 {{ collection.length }} 则</span>
      <RouterLink class="btn dark small" to="/notes">鉴赏笔记 →</RouterLink>
    </template>
    <StoryCards v-if="collection.length" :stories="collection" />
    <div v-else class="diptych">
      <img :src="base + 'art/country.webp'" alt="郊野疏林" />
      <div class="prose paper">
        <h2>还没有收藏的故事</h2>
        <p>点击故事旁的书签即可收藏。</p>
        <RouterLink class="text-link" to="/explore">浏览画中故事 →</RouterLink>
      </div>
    </div>
  </Folio>
</template>
