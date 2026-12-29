<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import gsap from 'gsap'
import {
  ArrowRight,
  ArrowLeft,
  X,
  Play,
  Pause,
  Map,
  Bookmark,
  Headphones,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  CheckCircle2,
  Sun,
  Moon,
  CloudSun,
  Maximize2,
  Share2,
} from 'lucide-vue-next'
import { chapters, hotspots } from '../data'
import { useMuseum } from '../store'
import DetailArt from '../components/DetailArt.vue'
import InkAtmosphere from '../components/InkAtmosphere.vue'
import { useModal } from '../modal'
const asset = (path) => import.meta.env.BASE_URL + path
const route = useRoute(),
  museum = useMuseum()
const selected = ref(null)
const overview = ref(route.query.overview === '1')
function toggleOverview() {
  if (!overview.value) {
    if (guided.value) endTour()
    stopSpeech()
    gsap.killTweensOf(offset)
  }
  overview.value = !overview.value
}
function viewDetail(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  offset.value = e.detail === 0 ? 0.5 : (e.clientX - rect.left) / rect.width
  activeChapter.value = chapters.reduce(
    (best, ch, i) => (Math.abs(ch.x - offset.value) < Math.abs(chapters[best].x - offset.value) ? i : best),
    0,
  )
  activeRoute.value = '全部'
  zoom.value = 1
  panY.value = chapterPan(activeChapter.value)
  overview.value = false
  clamp()
}
useModal(selected, closeDetail)
const activeChapter = ref(2),
  activeRoute = ref('全部'),
  zoom = ref(1),
  offset = ref(chapters[2].x),
  width = ref(1000),
  stage = ref(null),
  panY = ref(130)
const speaking = ref(false),
  toast = ref(''),
  assetError = ref(false)
const guided = ref(false),
  guideSeconds = ref(0),
  guidePaused = ref(false)
const chapter = computed(() => chapters[activeChapter.value])
const tileWidth = computed(() => (21341 / 16) * zoom.value)
const fullWidth = computed(() => tileWidth.value * 16)
const canvasHeight = computed(() => 1000 * zoom.value)
const scrollStyle = computed(() => ({
  width: fullWidth.value + 'px',
  height: canvasHeight.value + 'px',
  transform:
    'translate(' +
    (width.value / 2 - offset.value * fullWidth.value) +
    'px, calc(-50% + ' +
    panY.value +
    'px))',
}))
const visibleHotspots = computed(() =>
  hotspots.filter((h) => activeRoute.value === '全部' || h.kind === activeRoute.value),
)
let cleanupResize,
  tourTimer,
  toastTimer,
  touchPoints = new globalThis.Map(),
  lastPinch = 0,
  speechToken = 0
const drag = {
  down: false,
  x: 0,
  y: 0,
  pan: 0,
  offset: 0,
  moved: false,
  velocity: 0,
  lastX: 0,
  lastTime: 0,
  pinched: false,
}
function notify(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}
function stopSpeech() {
  speechToken++
  speaking.value = false
  window.speechSynthesis?.cancel()
}
async function speak(text) {
  stopSpeech()
  if (!('speechSynthesis' in window)) {
    notify('此浏览器不支持语音朗读，请阅读下方文字讲解')
    return
  }
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-CN'
  u.rate = 0.92
  const voices = window.speechSynthesis.getVoices()
  const voice = voices.find((v) => v.lang.startsWith('zh'))
  if (voice) u.voice = voice
  const token = speechToken
  speaking.value = true
  u.onend = () => {
    if (token === speechToken) speaking.value = false
  }
  u.onerror = () => {
    if (token === speechToken) {
      speaking.value = false
      notify('语音未能播放，文字讲解仍可阅读')
    }
  }
  window.speechSynthesis.speak(u)
}
function narration() {
  if (speaking.value) stopSpeech()
  else
    speak(
      selected.value
        ? selected.value.title + '。' + selected.value.text
        : chapter.value.title + '。' + chapter.value.text,
    )
}
async function selectHotspot(h) {
  if (document.fullscreenElement) await document.exitFullscreen()
  stopSpeech()
  selected.value = h
  museum.visit(h.id)
}
function closeDetail() {
  stopSpeech()
  selected.value = null
}
function chapterPan(index) {
  return [-210, -80, 130, 120, 30][index] * zoom.value
}
function jump(index) {
  overview.value = false
  gsap.killTweensOf(offset)
  activeChapter.value = index
  panY.value = chapterPan(index)
  if (museum.settings.motion)
    gsap.to(offset, { value: chapters[index].x, duration: 1.3, ease: 'power3.inOut', onUpdate: clamp })
  else {
    offset.value = chapters[index].x
    clamp()
  }
}
function clamp() {
  const half = width.value / fullWidth.value / 2
  offset.value = Math.max(half, Math.min(1 - half, offset.value))
  const limit = Math.max(0, (canvasHeight.value - (stage.value?.clientHeight || 460)) / 2)
  panY.value = Math.max(-limit, Math.min(limit, panY.value))
}
function setZoom(value) {
  zoom.value = Math.max(0.45, Math.min(2.2, value))
  clamp()
}
function pointerDown(e) {
  if (e.target.closest('button')) return
  touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY })
  stage.value?.setPointerCapture(e.pointerId)
  if (touchPoints.size === 2) {
    const [a, b] = [...touchPoints.values()]
    lastPinch = Math.hypot(a.x - b.x, a.y - b.y)
  }
  drag.down = true
  drag.x = e.clientX
  drag.offset = offset.value
  drag.moved = false
  drag.y = e.clientY
  drag.pan = panY.value
  drag.velocity = 0
  drag.lastX = e.clientX
  drag.lastTime = performance.now()
  drag.pinched = touchPoints.size > 1
  gsap.killTweensOf(offset)
}
function pointerMove(e) {
  if (!drag.down) return
  touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (touchPoints.size === 2) {
    drag.pinched = true
    const [a, b] = [...touchPoints.values()]
    const distance = Math.hypot(a.x - b.x, a.y - b.y)
    if (lastPinch) setZoom((zoom.value * distance) / lastPinch)
    lastPinch = distance
    return
  }
  const dx = e.clientX - drag.x
  const now = performance.now()
  drag.velocity = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastTime)
  drag.lastX = e.clientX
  drag.lastTime = now
  if (Math.abs(dx) > 4) drag.moved = true
  offset.value = drag.offset - dx / fullWidth.value
  panY.value = drag.pan + e.clientY - drag.y
  clamp()
}
function pointerUp(e) {
  touchPoints.delete(e.pointerId)
  if (touchPoints.size) {
    const a = [...touchPoints.values()][0]
    drag.x = a.x
    drag.y = a.y
    drag.pan = panY.value
    drag.offset = offset.value
  } else {
    drag.down = false
    lastPinch = 0
    if (museum.settings.motion && drag.moved && !drag.pinched && performance.now() - drag.lastTime < 100) {
      gsap.to(offset, {
        value: offset.value - (drag.velocity * 160) / fullWidth.value,
        duration: 0.65,
        ease: 'power3.out',
        onUpdate: clamp,
      })
    }
  }
}
function onWheel(e) {
  if (e.ctrlKey) {
    e.preventDefault()
    setZoom(zoom.value - e.deltaY * 0.002)
  } else {
    e.preventDefault()
    offset.value += (e.deltaX || e.deltaY) / fullWidth.value
    clamp()
  }
}
async function startTour() {
  overview.value = false
  await nextTick()
  selected.value = null
  activeRoute.value = '全部'
  guided.value = true
  guidePaused.value = false
  guideSeconds.value = 0
  jump(0)
  speak(chapters[0].title + '。' + chapters[0].text)
  clearInterval(tourTimer)
  tourTimer = setInterval(() => {
    if (guidePaused.value || selected.value) return
    guideSeconds.value++
    if (guideSeconds.value >= 150) {
      endTour()
      notify('导览结束')
      return
    }
    const index = Math.min(4, Math.floor(guideSeconds.value / 30))
    if (index !== activeChapter.value) {
      jump(index)
      speak(chapters[index].title + '。' + chapters[index].text)
    }
  }, 1000)
}
function endTour() {
  guided.value = false
  clearInterval(tourTimer)
  stopSpeech()
}
function guideStep(delta) {
  guideSeconds.value = Math.max(0, Math.min(149, (activeChapter.value + delta) * 30))
  jump(Math.floor(guideSeconds.value / 30))
  if (!guidePaused.value) speak(chapter.value.title + '。' + chapter.value.text)
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await stage.value.requestFullscreen()
  } catch {
    notify('此设备不支持全屏，可以横屏欣赏画卷')
  }
}
async function share() {
  const h = selected.value
  const url = location.origin + location.pathname + '#/story/' + h.id
  try {
    if (navigator.share) await navigator.share({ title: '入画汴京 · ' + h.title, text: h.text, url })
    else {
      await navigator.clipboard.writeText(url)
      notify('故事链接已复制')
    }
  } catch (e) {
    if (e.name !== 'AbortError') notify('分享不可用，请复制浏览器地址')
  }
}
function setAtmosphere(mode) {
  museum.setting('atmosphere', mode)
}
function handleVisibility() {
  if (document.hidden) {
    stopSpeech()
    if (guided.value) guidePaused.value = true
  }
}
function handleKeyboard(e) {
  if (overview.value) {
    if (e.key === 'Escape') toggleOverview()
    return
  }
  if (
    document.querySelector('[role=dialog]') ||
    selected.value ||
    ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
  )
    return
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    offset.value -= 0.015
    clamp()
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    offset.value += 0.015
    clamp()
  }
}
watch(guidePaused, (value) => {
  if (value) stopSpeech()
  else if (guided.value) speak(chapter.value.title + '。' + chapter.value.text)
})
function bindStage() {
  cleanupResize?.()
  if (stage.value) {
    const observer = new ResizeObserver((entries) => {
      width.value = entries[0].contentRect.width
      clamp()
    })
    observer.observe(stage.value)
    cleanupResize = () => observer.disconnect()
  }
}
watch(
  () => museum.settings.motion,
  (enabled) => {
    if (!enabled) gsap.killTweensOf(offset)
  },
)
onMounted(() => {
  window.addEventListener('keydown', handleKeyboard)
  bindStage()
  const index = chapters.findIndex((c) => c.id === route.query.chapter)
  if (index >= 0) {
    activeChapter.value = index
    panY.value = chapterPan(index)
    const x = Number(route.query.x)
    offset.value = x > 0 && x < 1 ? x : chapters[index].x
  }
  if (route.query.tour === '1') startTour()
  const spot = hotspots.find((h) => h.id === route.query.spot)
  if (spot) {
    activeChapter.value = spot.chapter
    offset.value = spot.x
    panY.value = (0.5 - spot.y) * canvasHeight.value
    selectHotspot(spot)
  }
  document.addEventListener('visibilitychange', handleVisibility)
})
onBeforeUnmount(() => {
  endTour()
  gsap.killTweensOf(offset)
  cleanupResize?.()
  clearTimeout(toastTimer)
  window.removeEventListener('keydown', handleKeyboard)
  document.removeEventListener('visibilitychange', handleVisibility)
})
function resetView() {
  setZoom(1)
  jump(activeChapter.value)
}
function locate(event) {
  overview.value = false
  const box = event.currentTarget.getBoundingClientRect()
  gsap.killTweensOf(offset)
  offset.value = (event.clientX - box.left) / box.width
  clamp()
}
function chooseChapter(i) {
  jump(i)
  if (guided.value) guideSeconds.value = i * 30
}
</script>
<template>
  <main class="scroll-page page-entrance">
    <div class="page-top">
      <div>
        <h1>长卷漫游</h1>
      </div>
      <div class="scroll-actions">
        <button class="btn outlined small" :aria-pressed="overview" @click="toggleOverview">
          {{ overview ? '返回局部' : '全卷' }}
        </button>
        <button class="btn outlined small" @click="guided ? endTour() : startTour()">
          <component :is="guided ? Pause : Play" :size="15" />
          {{ guided ? '结束导览' : '自动导览' }}
        </button>
      </div>
    </div>
    <div v-show="!overview" class="scroll-toolbar">
      <div class="filter-row">
        <button
          v-for="kind in ['全部', '人物', '建筑', '商业', '交通']"
          :key="kind"
          :class="{ active: activeRoute === kind }"
          @click="activeRoute = kind"
        >
          {{ kind === '全部' ? '全部故事' : kind }}
        </button>
      </div>
      <div class="atmosphere-row">
        <button
          v-for="mode in [
            { id: 'morning', icon: CloudSun, name: '晨雾' },
            { id: 'day', icon: Sun, name: '日光' },
            { id: 'night', icon: Moon, name: '暮色' },
          ]"
          :key="mode.id"
          :class="{ active: museum.settings.atmosphere === mode.id }"
          @click="setAtmosphere(mode.id)"
          :aria-label="mode.name"
        >
          <component :is="mode.icon" :size="16" />
          <span>{{ mode.name }}</span>
        </button>
      </div>
    </div>
    <figure v-if="overview" class="overview-sheet">
      <button type="button" class="full-painting" aria-label="点击画卷查看局部" @click="viewDetail">
        <img :src="asset('art/overview.webp')" alt="清明上河图全卷" draggable="false" />
      </button>
      <figcaption>自右向左读卷。点击画面放大。</figcaption>
    </figure>
    <div
      ref="stage"
      class="scroll-stage"
      :class="[museum.settings.atmosphere, { dragging: drag.down, 'is-overview': overview }]"
      tabindex="0"
      aria-label="可拖动的清明上河图长卷，使用方向键左右移动，按钮放大缩小"
      @pointerdown="pointerDown"
      @pointermove="pointerMove"
      @pointerup="pointerUp"
      @pointercancel="pointerUp"
      @wheel="onWheel"
    >
      <div class="scroll-art-layer" :style="scrollStyle">
        <img
          v-for="i in 16"
          :key="i"
          :src="asset('art/tile-' + (i - 1) + '.webp')"
          alt=""
          draggable="false"
          :style="{ width: tileWidth + 'px' }"
          @error="assetError = true"
        />
        <button
          v-for="(h, i) in visibleHotspots"
          :key="h.id"
          class="hotspot"
          :class="{ discovered: museum.visited.includes(h.id) }"
          :style="{ left: h.x * 100 + '%', top: h.y * 100 + '%', '--delay': i * 0.23 + 's' }"
          @click.stop="selectHotspot(h)"
          :aria-label="'探索' + h.title"
        >
          <span class="hotspot-core">
            <Check v-if="museum.visited.includes(h.id)" :size="12" />
            <span v-else>+</span>
          </span>
          <span class="hotspot-title">{{ h.title }}</span>
        </button>
      </div>
      <div class="atmosphere-overlay"></div>
      <div class="mist"></div>
      <InkAtmosphere :enabled="museum.settings.motion" :density="30" />
      <div v-if="assetError" class="asset-error">部分画卷未能加载，请检查连接后刷新页面。</div>
      <div class="stage-corner">
        <span>张择端 · 清明上河图</span>
        <small>北宋 / 绢本设色 / 故宫博物院藏</small>
      </div>
      <div class="stage-instruction">
        <Map :size="14" />
        拖动画卷 · 点击光点 · 双指缩放
      </div>
      <div class="zoom-control">
        <button @click="setZoom(zoom - 0.2)" aria-label="缩小"><ZoomOut :size="18" /></button>
        <span>{{ Math.round(zoom * 100) }}%</span>
        <button @click="setZoom(zoom + 0.2)" aria-label="放大"><ZoomIn :size="18" /></button>
        <i></i>
        <button @click="resetView" aria-label="重置视角">
          <RotateCcw :size="17" />
        </button>
        <button @click="fullscreen" aria-label="全屏"><Maximize2 :size="17" /></button>
      </div>
    </div>
    <div v-show="!overview" class="minimap-wrap">
      <span>城内</span>
      <div class="minimap" @click="locate">
        <img :src="asset('art/overview.webp')" alt="画卷全景导航" />
        <span
          class="minimap-window"
          :style="{ left: offset * 100 + '%', width: Math.max(3, (width / fullWidth) * 100) + '%' }"
        ></span>
      </div>
      <span>郊野</span>
    </div>
    <div v-if="guided" class="tour-bar">
      <span class="tour-pulse"></span>
      <strong>自动导览</strong>
      <span class="tour-time">
        {{ Math.floor(guideSeconds / 60) }}:{{ String(guideSeconds % 60).padStart(2, '0') }} / 2:30
      </span>
      <div class="tour-track"><i :style="{ width: (guideSeconds / 150) * 100 + '%' }"></i></div>
      <button @click="guideStep(-1)" aria-label="上一导览章节"><ArrowLeft :size="17" /></button>
      <button @click="guidePaused = !guidePaused" :aria-label="guidePaused ? '继续导览' : '暂停导览'">
        <Play v-if="guidePaused" :size="17" />
        <Pause v-else :size="17" />
      </button>
      <button @click="guideStep(1)" aria-label="下一导览章节"><ArrowRight :size="17" /></button>
    </div>
    <div class="chapter-tabs">
      <button
        v-for="(ch, i) in chapters"
        :key="ch.id"
        :class="{ active: activeChapter === i }"
        @click="chooseChapter(i)"
      >
        <span>{{ ch.tag }}</span>
        {{ ch.title }}
        <small>0{{ i + 1 }}</small>
      </button>
    </div>
    <section v-if="!overview" class="chapter-description">
      <div>
        <h2>{{ chapter.title }}</h2>
        <p>{{ chapter.text }}</p>
        <a
          v-if="chapter.source"
          class="colophon-link"
          :href="chapter.source.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ chapter.text.startsWith('“') ? '摘自' : '参见' }} {{ chapter.source.label }} ↗
        </a>
      </div>
      <button class="btn outlined" @click="narration">
        <Pause v-if="speaking" :size="17" />
        <Headphones v-else :size="17" />
        {{ speaking ? '停止讲解' : '播放讲解' }}
      </button>
    </section>
  </main>
  <Transition name="toast">
    <div v-if="toast" class="toast-message" role="status">
      <CheckCircle2 :size="18" />
      {{ toast }}
    </div>
  </Transition>
  <Transition name="modal">
    <div v-if="selected" class="modal-backdrop" @click.self="closeDetail">
      <section class="detail-panel" role="dialog" aria-modal="true" :aria-label="selected.title">
        <button class="close-modal" @click="closeDetail" aria-label="关闭讲解"><X :size="20" /></button>
        <div class="detail-image">
          <DetailArt :story="selected" />
          <span>{{ selected.kind }} · {{ chapters[selected.chapter].title }}</span>
        </div>
        <div class="detail-content">
          <h2>{{ selected.title }}</h2>
          <p>{{ selected.text }}</p>
          <a
            v-if="selected.source"
            class="colophon-link"
            :href="selected.source.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ selected.text.startsWith('“') ? '摘自' : '参见' }} {{ selected.source.label }} ↗
          </a>

          <div class="detail-audio">
            <button @click="narration" :aria-label="speaking ? '停止语音讲解' : '播放语音讲解'">
              <Pause v-if="speaking" :size="20" />
              <Play v-else :size="20" fill="currentColor" />
            </button>
            <div>
              <strong>{{ speaking ? '正在播放' : '播放讲解' }}</strong>
            </div>
            <div class="audio-wave" :class="{ playing: speaking }">
              <i v-for="i in 10" :key="i" :style="{ '--i': i }"></i>
            </div>
          </div>
          <div class="detail-actions">
            <button class="btn outlined" @click="museum.favorite(selected.id)">
              <Bookmark :size="17" :fill="museum.favorites.includes(selected.id) ? 'currentColor' : 'none'" />
              {{ museum.favorites.includes(selected.id) ? '已收藏' : '收藏故事' }}
            </button>
            <button class="btn outlined" @click="share">
              <Share2 :size="17" />
              分享
            </button>
          </div>
          <RouterLink class="text-link" :to="'/story/' + selected.id">查看详情 · 写笔记 →</RouterLink>
          <div class="discovered-note">
            <CheckCircle2 :size="14" />
            已读 {{ museum.visited.length }} / {{ hotspots.length }}
          </div>
        </div>
      </section>
    </div>
  </Transition>
</template>
