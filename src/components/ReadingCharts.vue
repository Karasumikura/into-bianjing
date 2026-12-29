<script setup>
import { computed, ref } from 'vue'
import { useMuseum } from '../store'
import { recentDays } from '../library'
import { chapters } from '../data'
const props = defineProps({ stories: Array })
const museum = useMuseum(),
  span = ref(7),
  focus = ref(null)
const history = computed(() =>
  recentDays(span.value).map((day) => ({
    day,
    value: props.stories.filter((s) => museum.readings[day]?.includes(s.id)).length,
  })),
)
const top = computed(() => Math.max(1, ...history.value.map((h) => h.value)))
const points = computed(() =>
  history.value.map((d, i) => ({
    ...d,
    x: 12 + (i * 456) / (span.value - 1),
    y: 132 - (109 * d.value) / top.value,
  })),
)
const current = computed(() => points.value[focus.value] || points.value.at(-1))
const line = computed(() => points.value.map((d) => d.x + ',' + d.y).join(' '))
const saved = computed(() =>
  chapters.map((c, i) => ({
    ...c,
    value: props.stories.filter((s) => s.chapter === i && museum.favorites.includes(s.id)).length,
  })),
)
const total = computed(() => saved.value.reduce((a, b) => a + b.value, 0))
function selectPeriod(n) {
  span.value = n
  focus.value = null
}
</script>
<template>
  <div class="study-grid more-charts">
    <section class="paper prose">
      <div class="chart-head">
        <h2>每日阅读</h2>
        <div class="chart-period">
          <button v-for="n in [7, 30]" :key="n" :aria-pressed="span === n" @click="selectPeriod(n)">
            {{ n }} 天
          </button>
        </div>
      </div>
      <strong class="day-readout">{{ current.day.slice(5) }}　{{ current.value }} 则</strong>
      <svg
        viewBox="0 0 480 167"
        class="timeline-chart"
        role="img"
        :aria-label="'最近' + span + '天阅读趋势'"
        @mouseleave="focus = null"
      >
        <path d="M12 23H468 M12 77H468 M12 132H468" stroke="var(--line)" stroke-dasharray="3 4" />
        <polygon :points="'12,132 ' + line + ' 468,132'" fill="var(--chart)" opacity=".09" />
        <polyline :points="line" fill="none" stroke="var(--chart)" stroke-width="2.5" />
        <g v-for="(d, i) in points" :key="d.day">
          <circle
            :cx="d.x"
            :cy="d.y"
            :r="current.day === d.day ? 5 : 3"
            :fill="d === current ? 'var(--cinnabar)' : 'var(--chart)'"
          />
          <text
            v-if="i === 0 || i === span - 1 || i === Math.floor(span / 2)"
            :x="i === 0 ? 1 : i === span - 1 ? 479 : d.x"
            y="159"
            :text-anchor="i === 0 ? 'start' : i === span - 1 ? 'end' : 'middle'"
          >
            {{ d.day.slice(5) }}
          </text>
          <rect
            :x="d.x - 220 / (span - 1)"
            y="5"
            :width="440 / (span - 1)"
            height="137"
            fill="transparent"
            tabindex="0"
            :aria-label="d.day + ' ' + d.value + '则'"
            @focus="focus = i"
            @pointerenter="focus = i"
            @click="focus = i"
          />
        </g>
      </svg>
      <p>同一天多次阅读同一则故事，只计一次。保留近 30 天的记录。</p>
    </section>
    <section class="paper prose">
      <div class="chart-head">
        <h2>分段收藏</h2>
        <span>共 {{ total }} 则</span>
      </div>
      <div class="by-chapter">
        <RouterLink
          v-for="c in saved"
          :key="c.id"
          :to="{
            path: '/explore',
            query: { chapter: c.id, status: 'saved', kind: museum.statsKind || undefined },
          }"
          :aria-label="c.title + '收藏' + c.value + '则'"
        >
          <b>{{ c.value }}</b>
          <i :style="{ height: Math.max(1, (c.value / 3) * 100) + 'px' }"></i>
          <span>{{ c.title }}</span>
        </RouterLink>
      </div>
      <p>{{ total ? '点选篇章，查看其中已收藏的故事。' : '在故事页点一下书签，这里就能看到收藏分布。' }}</p>
    </section>
  </div>
</template>
