<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import {
  X,
  Compass,
  Map,
  Bookmark,
  Sparkles,
  Volume2,
  VolumeX,
  Settings2,
  CheckCircle2,
  Landmark,
  Menu,
} from 'lucide-vue-next'
import { useMuseum } from './store'
import { createAmbient } from './ambient'
import { UserRound } from 'lucide-vue-next'
const route = useRoute(),
  router = useRouter(),
  museum = useMuseum()
watch(
  () => museum.settings.theme,
  (theme) => document.documentElement.classList.toggle('dark', theme === 'dark'),
  { immediate: true },
)
const page = computed(() => route.meta.tab || route.name)
const settingsOpen = ref(false),
  mobileMenu = ref(false),
  toast = ref('')
let soundRequested = false,
  toastTimer
const nav = [
  { id: 'home', path: '/', name: '展馆首页', icon: Landmark },
  { id: 'scroll', path: '/scroll', name: '长卷漫游', icon: Map },
  { id: 'explore', path: '/explore', name: '主题探索', icon: Compass },
  { id: 'quests', path: '/quests', name: '汴京寻宝', icon: Sparkles },
  { id: 'collection', path: '/collection', name: '我的藏阁', icon: Bookmark },
]
const ambient = createAmbient((enabled) => {
  if (!enabled && museum.settings.sound) soundRequested = false
  museum.setting('sound', enabled)
})
function notify(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}
function go(path) {
  mobileMenu.value = false
  router.push(path)
  window.scrollTo({ top: 0, behavior: museum.settings.motion ? 'smooth' : 'instant' })
}
function setAtmosphere(mode) {
  museum.setting('atmosphere', mode)
}
async function toggleSound() {
  if (soundRequested) {
    stopAmbient()
    return
  }
  soundRequested = true
  try {
    if (await ambient.start()) notify('环境音已开启')
  } catch {
    soundRequested = false
    notify('环境音未能播放，请再次点击开启或检查浏览器声音权限')
  }
}
function stopAmbient() {
  soundRequested = false
  ambient.stop()
}
function handleVisibility() {
  if (document.hidden) stopAmbient()
}
function toggleMotion() {
  museum.setting('motion', !museum.settings.motion)
}
function handleKeyboard(e) {
  if (e.key === 'Escape') {
    settingsOpen.value = false
    mobileMenu.value = false
  }
  if (e.key === 'Tab') {
    const dialog = document.querySelector('.modal-backdrop [role="dialog"]')
    if (dialog) {
      const buttons = [...dialog.querySelectorAll('button:not(:disabled), a[href], input')]
      const first = buttons[0],
        last = buttons[buttons.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
  }
}
watch(
  () => museum.settings.motion,
  (value) => document.documentElement.classList.toggle('reduced-motion', !value),
)
watch(
  () => route.path,
  async () => {
    settingsOpen.value = false
    mobileMenu.value = false

    await nextTick()
    const els = document.querySelectorAll('.page-entrance')
    if (museum.settings.motion && els.length)
      gsap.fromTo(
        els,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, clearProps: 'transform,opacity' },
      )
  },
)
let previousFocus
watch(settingsOpen, async (open) => {
  if (open) {
    previousFocus = document.activeElement
    await nextTick()
    document.querySelector('[role="dialog"] button')?.focus()
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
    previousFocus?.focus()
  }
})
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) museum.setting('motion', false)
  document.documentElement.classList.toggle('reduced-motion', !museum.settings.motion)
  window.addEventListener('keydown', handleKeyboard)
  museum.setting('sound', false)
  document.addEventListener('visibilitychange', handleVisibility)
})
onBeforeUnmount(() => {
  stopAmbient()
  clearTimeout(toastTimer)
  window.removeEventListener('keydown', handleKeyboard)
  document.removeEventListener('visibilitychange', handleVisibility)
})
</script>
<template>
  <div class="museum-app" :class="{ 'no-motion': !museum.settings.motion }">
    <header class="site-header">
      <a class="brand" href="#/" @click.prevent="go('/')">
        <span class="brand-seal">汴</span>
        <span>
          <strong>入画汴京</strong>
          <small>INTO BIANJING</small>
        </span>
      </a>
      <nav class="desktop-nav" aria-label="主导航">
        <a
          v-for="item in nav"
          :key="item.id"
          :href="'#' + item.path"
          :class="{ active: page === item.id }"
          @click.prevent="go(item.path)"
        >
          {{ item.name }}
          <span v-if="page === item.id" class="nav-dot"></span>
        </a>
      </nav>
      <div class="header-actions">
        <button
          class="icon-btn"
          aria-label="环境音"
          :aria-pressed="museum.settings.sound"
          @click="toggleSound"
        >
          <Volume2 v-if="museum.settings.sound" :size="19" />
          <VolumeX v-else :size="19" />
        </button>
        <button class="icon-btn" aria-label="打开设置" @click="settingsOpen = true">
          <Settings2 :size="19" />
        </button>
        <RouterLink class="account" to="/profile" aria-label="个人中心">
          <UserRound :size="18" />
          <span>{{ museum.user || '个人中心' }}</span>
        </RouterLink>
        <button class="icon-btn mobile-menu" aria-label="展开导航" @click="mobileMenu = !mobileMenu">
          <Menu :size="20" />
        </button>
      </div>
    </header>
    <nav v-if="mobileMenu" class="mobile-dropdown">
      <a v-for="item in nav" :key="item.id" :href="'#' + item.path" @click.prevent="go(item.path)">
        {{ item.name }}
      </a>
    </nav>
    <p v-if="museum.writeFailed" role="alert" class="error">浏览器存储不可用，本次更改仅在当前页面有效。</p>
    <RouterView />
    <nav class="bottom-nav" aria-label="移动端导航">
      <a
        v-for="item in nav"
        :key="item.id"
        :href="'#' + item.path"
        :class="{ active: page === item.id }"
        @click.prevent="go(item.path)"
      >
        <component :is="item.icon" :size="21" />
        <span>{{ item.name }}</span>
      </a>
    </nav>
    <Transition name="toast">
      <div v-if="toast" class="toast-message" role="status">
        <CheckCircle2 :size="18" />
        {{ toast }}
      </div>
    </Transition>
    <Transition name="modal">
      <div v-if="settingsOpen" class="modal-backdrop" @click.self="settingsOpen = false">
        <section class="simple-modal" role="dialog" aria-modal="true" aria-label="体验设置">
          <button class="close-modal" @click="settingsOpen = false" aria-label="关闭设置">
            <X :size="20" />
          </button>

          <h2>体验设置</h2>
          <div class="setting-row">
            <span>
              <strong>深色模式</strong>
              <small>全站配色，保留画卷原色</small>
            </span>
            <button
              class="switch"
              :class="{ on: museum.settings.theme === 'dark' }"
              role="switch"
              :aria-checked="museum.settings.theme === 'dark'"
              aria-label="深色模式"
              @click="museum.setting('theme', museum.settings.theme === 'dark' ? 'light' : 'dark')"
            >
              <i></i>
            </button>
          </div>

          <div class="setting-row">
            <span>
              <strong>沉浸动效</strong>
              <small>首页涟漪、章节切换和光点动画</small>
            </span>
            <button
              class="switch"
              :class="{ on: museum.settings.motion }"
              role="switch"
              :aria-checked="museum.settings.motion"
              aria-label="沉浸动效"
              @click="toggleMotion"
            >
              <i></i>
            </button>
          </div>
          <div class="setting-row">
            <span>
              <strong>环境音</strong>
              <small>风声与水声</small>
            </span>
            <button
              class="switch"
              :class="{ on: museum.settings.sound }"
              role="switch"
              :aria-checked="museum.settings.sound"
              aria-label="环境音"
              @click="toggleSound"
            >
              <i></i>
            </button>
          </div>
          <div class="setting-row">
            <span>
              <strong>画卷氛围</strong>
              <small>仅用于长卷漫游</small>
            </span>
          </div>
          <div class="mode-selector">
            <button
              v-for="mode in [
                { id: 'morning', name: '晨雾' },
                { id: 'day', name: '日光' },
                { id: 'night', name: '暮色' },
              ]"
              :key="mode.id"
              :class="{ active: museum.settings.atmosphere === mode.id }"
              @click="setAtmosphere(mode.id)"
            >
              {{ mode.name }}
            </button>
          </div>
          <RouterLink class="text-link" to="/settings">更多设置 →</RouterLink>
          <p class="settings-note">收藏、印章和设置保存在当前浏览器。</p>
        </section>
      </div>
    </Transition>
  </div>
</template>
