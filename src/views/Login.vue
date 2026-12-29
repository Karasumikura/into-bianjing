<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMuseum } from '../store'
import Folio from '../components/Folio.vue'
const museum = useMuseum(),
  router = useRouter(),
  route = useRoute()
const register = ref(false),
  name = ref(''),
  error = ref('')
const base = import.meta.env.BASE_URL
function enter(value) {
  const nick = value.trim()
  if (nick.length < 2 || nick.length > 12) {
    error.value = '请填写 2 至 12 个字符的昵称'
    return
  }
  error.value = museum.login(nick, register.value)
  if (error.value) return
  const dest = route.query.redirect
  const allowed =
    typeof dest === 'string' &&
    /^\/(notes|profile)([/?]|$)/.test(dest) &&
    router.resolve(dest).meta.requiresAuth
  router.replace(allowed ? dest : '/profile')
}
function toggleRegister() {
  register.value = !register.value
  error.value = ''
}
</script>
<template>
  <Folio :title="register ? '注册昵称' : '登录藏阁'">
    <div class="diptych">
      <img :src="base + 'art/bridge.webp'" alt="虹桥局部" />
      <form class="paper study-form" @submit.prevent="enter(name)">
        <h2>{{ register ? '注册本机昵称' : '鉴赏笔记' }}</h2>
        <p>用昵称登录，笔记按昵称保存。同一浏览器下的收藏和阅读进度共用。</p>
        <label>
          昵称
          <input v-model="name" required maxlength="12" placeholder="输入 2 至 12 个字符" />
        </label>
        <p class="error" role="alert" v-if="error">{{ error }}</p>
        <div class="study-actions">
          <button class="btn dark">{{ register ? '注册并登录' : '登录' }}</button>
          <button type="button" @click="toggleRegister">
            {{ register ? '返回登录' : '注册新昵称' }}
          </button>
        </div>
        <button v-if="!register" class="text-link" type="button" @click="enter('汴京访客')">
          使用演示账号「汴京访客」进入 →
        </button>
      </form>
    </div>
  </Folio>
</template>
