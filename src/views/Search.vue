<script setup>
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { chapters, routes } from '../data'
import { readFilters, cleanQuery } from '../store'
import Folio from '../components/Folio.vue'
const router = useRouter(),
  filters = reactive(readFilters(useRoute().query))
function search() {
  router.push({ path: '/explore', query: cleanQuery(filters) })
}
</script>
<template>
  <Folio title="高级筛选">
    <form class="paper study-form" @submit.prevent="search">
      <label>
        关键词
        <input v-model.trim="filters.q" placeholder="输入故事标题或内容" />
      </label>
      <label>
        主题
        <select v-model="filters.kind">
          <option value="">全部主题</option>
          <option v-for="r in routes" :key="r.id">{{ r.id }}</option>
        </select>
      </label>
      <label>
        画卷篇章
        <select v-model="filters.chapter">
          <option value="">全部篇章</option>
          <option v-for="c in chapters" :key="c.id" :value="c.id">{{ c.title }}</option>
        </select>
      </label>
      <label>
        阅读状态
        <select v-model="filters.status">
          <option value="">全部状态</option>
          <option value="saved">已收藏</option>
          <option value="visited">已读</option>
          <option value="new">未读</option>
        </select>
      </label>
      <div class="study-actions">
        <button class="btn dark">查看结果</button>
        <button type="button" @click="Object.assign(filters, readFilters({}))">重置条件</button>
      </div>
    </form>
  </Folio>
</template>
