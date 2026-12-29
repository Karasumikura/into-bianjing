<script setup>
import { computed, ref } from 'vue'
import { ElDialog } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useMuseum } from '../store'
import { hotspots } from '../data'
import { categoryPath } from '../library'
import Folio from '../components/Folio.vue'
import Missing from './Missing.vue'
import DetailArt from '../components/DetailArt.vue'
const museum = useMuseum(),
  route = useRoute(),
  router = useRouter()
const note = computed(() => museum.notes.find((n) => n.id === route.params.id))
const story = computed(() => hotspots.find((h) => h.id === note.value?.story))
const deleting = ref(false)
function remove() {
  museum.removeNote(note.value.id)
  router.replace({ path: '/notes', query: route.query })
}
</script>
<template>
  <Missing v-if="!note" message="当前昵称下没有这篇笔记" />
  <Folio v-else :title="note.title">
    <template #actions>
      <RouterLink :to="{ path: '/notes', query: route.query }">返回笔记列表</RouterLink>
      <RouterLink class="btn dark small" :to="{ path: '/notes/' + note.id + '/edit', query: route.query }">
        编辑
      </RouterLink>
      <button class="error" @click="deleting = true">删除</button>
    </template>
    <article class="diptych note-page">
      <DetailArt v-if="story" :story="story" />
      <div class="paper prose">
        <div class="note-meta">
          {{ categoryPath(museum.categories, note.category) }}　{{
            new Date(note.updated).toLocaleDateString('zh-CN')
          }}
        </div>
        <p class="note-body">{{ note.body }}</p>
        <RouterLink v-if="story" class="text-link" :to="'/story/' + story.id">
          关联故事　{{ story.title }} ↗
        </RouterLink>
      </div>
    </article>
    <ElDialog v-model="deleting" title="删除笔记" width="min(92vw,460px)" align-center>
      <p>确定删除《{{ note.title }}》吗？删除后无法恢复。</p>
      <template #footer>
        <button @click="deleting = false">取消</button>
        　
        <button class="btn dark small" @click="remove">确认删除</button>
      </template>
    </ElDialog>
  </Folio>
</template>
