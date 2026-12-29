<script setup>
import { computed } from 'vue'
import { useMuseum } from '../store'
import { routes, chapters } from '../data'
import ReadingCharts from '../components/ReadingCharts.vue'
import Folio from '../components/Folio.vue'
const museum = useMuseum()
const total = computed(() => museum.statsStories.length)
const count = (items, ids) => items.filter((h) => ids.includes(h.id)).length
const visited = computed(() => count(museum.statsStories, museum.visited))
const bars = computed(() =>
  chapters.map((chapter, i) => {
    const items = museum.statsStories.filter((h) => h.chapter === i)
    return { ...chapter, total: items.length, n: count(items, museum.visited) }
  }),
)
</script>
<template>
  <Folio title="探索统计">
    <template #actions><RouterLink to="/quests">返回汴京寻宝 →</RouterLink></template>
    <div class="filter-row chart-filter">
      <button
        v-for="kind in ['', ...routes.map((r) => r.id)]"
        :key="kind"
        :class="{ active: museum.statsKind === kind }"
        @click="museum.statsKind = kind"
      >
        {{ kind || '全部' }}
      </button>
    </div>
    <div class="study-grid">
      <section class="paper prose">
        <div class="eyebrow">01 / 故事分布</div>
        <h2>分段阅读进度</h2>
        <div v-for="b in bars" :key="b.id" class="bar">
          <span>{{ b.title }}</span>
          <div>
            <i :style="{ width: (b.total / 3) * 100 + '%' }">
              <b :style="{ width: (b.total ? b.n / b.total : 0) * 100 + '%' }" />
            </i>
          </div>
          <span>{{ b.n }} / {{ b.total }}</span>
        </div>
        <p>深色表示已读，浅色表示未读。</p>
      </section>
      <section class="paper prose">
        <div class="eyebrow">02 / 探索进度</div>
        <h2>{{ museum.statsKind || '全部' }}故事已读占比</h2>
        <div class="donut" :style="{ '--amount': (visited / total) * 100 + '%' }">
          <strong>{{ Math.round((visited / total) * 100) }}%</strong>
        </div>
        <p>
          已读 {{ visited }} / {{ total }}　已收藏 {{ count(museum.statsStories, museum.favorites) }}　未读
          {{ total - visited }}
        </p>
        <RouterLink
          class="text-link"
          :to="{ path: '/explore', query: { kind: museum.statsKind || undefined } }"
        >
          查看故事 →
        </RouterLink>
      </section>
    </div>
    <ReadingCharts :stories="museum.statsStories" />
  </Folio>
</template>
