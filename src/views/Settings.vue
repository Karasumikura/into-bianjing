<script setup>
import { useMuseum } from '../store'
import Folio from '../components/Folio.vue'
const museum = useMuseum()
</script>
<template>
  <Folio title="偏好设置">
    <div class="paper study-form">
      <label>
        <input
          type="checkbox"
          :checked="museum.settings.theme === 'dark'"
          @change="museum.setting('theme', $event.target.checked ? 'dark' : 'light')"
        />
        深色模式
      </label>
      <label>
        画卷氛围
        <select
          :value="museum.settings.atmosphere"
          @change="museum.setting('atmosphere', $event.target.value)"
        >
          <option value="morning">晨雾</option>
          <option value="day">日光</option>
          <option value="night">暮色</option>
        </select>
      </label>
      <label>
        笔记每页条数
        <select
          :value="museum.settings.pageSize"
          @change="museum.setting('pageSize', Number($event.target.value))"
        >
          <option v-for="n in [3, 5, 10, 20]" :key="n" :value="n">{{ n }} 条</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          :checked="museum.settings.motion"
          @change="museum.setting('motion', $event.target.checked)"
        />
        开启沉浸动效
      </label>
      <div class="study-actions">
        <RouterLink class="btn dark" to="/scroll">前往长卷</RouterLink>
        <RouterLink to="/notes">查看笔记 →</RouterLink>
      </div>
      <p>偏好设置会自动保存在本机。</p>
    </div>
  </Folio>
</template>
