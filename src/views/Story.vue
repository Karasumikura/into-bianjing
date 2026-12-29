<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Bookmark, PenLine } from 'lucide-vue-next'
import { hotspots, chapters } from '../data'
import { useMuseum } from '../store'
import Missing from './Missing.vue'
import DetailArt from '../components/DetailArt.vue'
import Folio from '../components/Folio.vue'
const route = useRoute(),
  museum = useMuseum()
const story = computed(() => hotspots.find((h) => h.id === route.params.id))
const chapter = computed(() => chapters[story.value.chapter])
watch(
  story,
  (h) => {
    if (h) museum.visit(h.id)
  },
  { immediate: true },
)
</script>
<template>
  <Folio v-if="story" :title="story.title">
    <template #actions>
      <RouterLink to="/explore">全部故事</RouterLink>
      <RouterLink to="/collection">我的藏阁 →</RouterLink>
    </template>
    <article class="diptych">
      <DetailArt :story="story" />
      <div class="paper prose">
        <div class="eyebrow">{{ chapter.title }}　/　{{ story.kind }}</div>

        <p>{{ story.text }}</p>
        <a
          v-if="story.source"
          class="colophon-link"
          :href="story.source.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ story.text.startsWith('“') ? '摘自' : '参见' }} {{ story.source.label }} ↗
        </a>

        <div class="study-actions">
          <button class="btn outlined" @click="museum.favorite(story.id)">
            <Bookmark :size="16" />
            {{ museum.favorites.includes(story.id) ? '取消收藏' : '收藏故事' }}
          </button>
          <RouterLink class="btn dark" :to="'/notes/new?story=' + story.id">
            <PenLine :size="16" />
            写鉴赏笔记
          </RouterLink>
        </div>
        <RouterLink class="text-link" :to="'/scroll?spot=' + story.id">在原画中查看 →</RouterLink>
      </div>
    </article>
  </Folio>
  <Missing v-else message="没有找到这则画中故事" />
</template>
