<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { X, Search, Users, Landmark, Store, Ship, ArrowRight } from 'lucide-vue-next'
import { chapters, hotspots, routes } from '../data'
import { useMuseum } from '../store'
import { readFilters, cleanQuery } from '../store'
import StoryCards from '../components/StoryCards.vue'
const route = useRoute(),
  router = useRouter(),
  museum = useMuseum()
const icons = { users: Users, landmark: Landmark, store: Store, ship: Ship }
const filters = computed(() => readFilters(route.query))
function update(patch) {
  router.replace({ path: '/explore', query: cleanQuery({ ...filters.value, ...patch }) })
}
const query = computed({ get: () => filters.value.q, set: (q) => update({ q }) })
const activeRoute = computed({
  get: () => filters.value.kind || '全部',
  set: (v) => update({ kind: v === '全部' ? '' : v }),
})
const filteredHotspots = computed(() =>
  hotspots.filter((h) => {
    const { q, kind, chapter, status } = filters.value
    return (
      (!kind || kind === h.kind) &&
      (!chapter || chapters[h.chapter].id === chapter) &&
      (h.title + h.text + h.kind).includes(q.trim()) &&
      (!status ||
        (status === 'saved'
          ? museum.favorites.includes(h.id)
          : museum.visited.includes(h.id) === (status === 'visited')))
    )
  }),
)
</script>
<template>
  <main class="content-page section-wrap page-entrance">
    <div class="page-top">
      <h1>主题探索</h1>
      <span class="progress-pill">已读 {{ museum.visited.length }} / {{ hotspots.length }}</span>
    </div>
    <div class="explore-route-grid">
      <button
        v-for="r in routes"
        :key="r.id"
        class="explore-route"
        :class="{ active: activeRoute === r.id }"
        @click="activeRoute = activeRoute === r.id ? '全部' : r.id"
      >
        <component :is="icons[r.icon]" :size="28" :style="{ color: r.color }" />
        <h2>{{ r.title }}</h2>
        <p>{{ r.sub }}</p>
        <div class="route-progress">
          <i
            :style="{
              width:
                (hotspots.filter((h) => h.kind === r.id && museum.visited.includes(h.id)).length /
                  hotspots.filter((h) => h.kind === r.id).length) *
                  100 +
                '%',
            }"
          ></i>
        </div>
        <small>
          {{ hotspots.filter((h) => h.kind === r.id && museum.visited.includes(h.id)).length }} /
          {{ hotspots.filter((h) => h.kind === r.id).length }} 故事
          <ArrowRight :size="14" />
        </small>
      </button>
    </div>
    <div class="stories-heading">
      <h2>
        {{ activeRoute === '全部' ? '画中故事' : activeRoute }}
        <span>{{ filteredHotspots.length }}</span>
      </h2>
      <label class="search-field">
        <Search :size="17" />
        <input v-model="query" placeholder="搜索画中故事" aria-label="搜索故事" />
        <button v-if="query" @click="query = ''" aria-label="清空搜索"><X :size="15" /></button>
      </label>
    </div>
    <div class="study-actions search-actions">
      <RouterLink :to="{ path: '/search', query: route.query }">高级筛选 ↗</RouterLink>
    </div>
    <div class="study-actions criteria" v-if="Object.keys(route.query).length">
      <span>{{ filteredHotspots.length }} 则故事</span>
      <span v-if="filters.chapter">{{ chapters.find((c) => c.id === filters.chapter).title }}</span>
      <span>{{ { saved: '已收藏', visited: '已读', new: '未读' }[filters.status] }}</span>
      <button v-if="Object.keys(route.query).length" @click="router.replace('/explore')">清除筛选</button>
    </div>
    <StoryCards :stories="filteredHotspots" />
    <div v-if="!filteredHotspots.length" class="empty-state">
      <Search :size="40" />
      <h2>没有匹配的结果</h2>
      <p>可清除筛选条件后再查。</p>
      <button class="btn outlined" @click="router.replace('/explore')">查看全部故事</button>
    </div>
  </main>
</template>
