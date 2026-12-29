<script setup>
import { useRouter } from 'vue-router'
import { useMuseum } from '../store'
import Folio from '../components/Folio.vue'
const museum = useMuseum(),
  router = useRouter()
const base = import.meta.env.BASE_URL
function logout() {
  museum.logout()
  router.replace('/')
}
</script>
<template>
  <Folio :title="museum.user">
    <template #actions><button @click="logout">退出登录</button></template>
    <div class="diptych">
      <img :src="base + 'art/river.webp'" alt="汴河舟楫" />
      <nav class="contents-list">
        <RouterLink to="/notes">
          鉴赏笔记
          <small>{{ museum.notes.length }} 篇　↗</small>
        </RouterLink>
        <RouterLink to="/collection">
          我的藏阁
          <small>{{ museum.favorites.length }} 则收藏　↗</small>
        </RouterLink>
        <RouterLink to="/stats">
          探索统计
          <small>已读 {{ museum.visited.length }} 则　↗</small>
        </RouterLink>
        <RouterLink to="/settings">
          偏好设置
          <small>画卷与分页　↗</small>
        </RouterLink>
      </nav>
    </div>
  </Folio>
</template>
