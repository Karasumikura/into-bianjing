<script setup>
import { ArrowUpRight, Bookmark, Check } from 'lucide-vue-next'
import { chapters } from '../data'
import { useMuseum } from '../store'
import DetailArt from './DetailArt.vue'
defineProps({ stories: Array })
const museum = useMuseum()
</script>
<template>
  <div class="stories-grid">
    <article v-for="h in stories" :key="h.id" class="story-card">
      <button class="story-image" @click="$router.push('/story/' + h.id)">
        <DetailArt :story="h" />
        <span>{{ h.kind }}</span>
        <i v-if="museum.visited.includes(h.id)">
          <Check :size="14" />
          已读
        </i>
      </button>
      <div class="story-body">
        <small>{{ chapters[h.chapter].title }}</small>
        <h3>
          <button @click="$router.push('/story/' + h.id)">{{ h.title }}</button>
          <button
            :aria-label="museum.favorites.includes(h.id) ? '取消收藏' + h.title : '收藏' + h.title"
            :class="{ saved: museum.favorites.includes(h.id) }"
            @click="museum.favorite(h.id)"
          >
            <Bookmark :size="18" :fill="museum.favorites.includes(h.id) ? 'currentColor' : 'none'" />
          </button>
        </h3>
        <p>{{ h.text }}</p>
        <button class="text-link entry" @click="$router.push('/story/' + h.id)">
          查看详情
          <ArrowUpRight :size="15" />
        </button>
      </div>
    </article>
  </div>
</template>
