<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { ElForm, ElFormItem, ElInput, ElSelect, ElOption } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useMuseum } from '../store'
import { categoryPath } from '../library'
import { hotspots } from '../data'
import Missing from './Missing.vue'
import Folio from '../components/Folio.vue'
const museum = useMuseum(),
  route = useRoute(),
  router = useRouter(),
  form = ref()
const note = computed(() => museum.notes.find((n) => n.id === route.params.id))
const fields = reactive({ title: '', story: '', body: '', category: '' })
watch(
  () => route.fullPath,
  () => {
    const n = note.value
    const initial = hotspots.find((h) => h.id === route.query.story)?.id || ''
    Object.assign(fields, {
      title: n?.title || '',
      story: n?.story || initial,
      body: n?.body || '',
      category: n?.category || museum.categories.find((c) => c.id === route.query.category)?.id || '',
    })
    form.value?.clearValidate()
  },
  { immediate: true },
)

const rules = {
  title: [{ required: true, min: 2, max: 36, message: '标题需填写 2 至 36 个字符', trigger: 'blur' }],
  story: [{ required: true, message: '请选择一则画中故事', trigger: 'change' }],
  body: [{ required: true, min: 5, max: 1000, message: '正文长度为 5 至 1000 个字符', trigger: 'blur' }],
}
async function submit() {
  fields.title = fields.title.trim()
  fields.body = fields.body.trim()
  if (!(await form.value.validate().catch(() => false))) return
  museum.saveNote(route.params.id, fields)
  router.replace({
    path: '/notes',
    query:
      route.query.category && route.query.category === (fields.category || 'none')
        ? { category: route.query.category }
        : {},
  })
}
</script>
<template>
  <Missing v-if="route.params.id && !note" message="当前昵称下没有这篇笔记" />
  <Folio v-else :title="note ? '编辑笔记' : '新建笔记'">
    <template #actions>
      <RouterLink :to="{ path: '/notes', query: route.params.id ? route.query : {} }">
        返回笔记列表 →
      </RouterLink>
    </template>
    <ElForm
      class="paper"
      :model="fields"
      ref="form"
      :rules="rules"
      label-position="top"
      @submit.prevent="submit"
    >
      <ElFormItem label="笔记标题" prop="title">
        <ElInput v-model="fields.title" placeholder="输入笔记标题" maxlength="36" show-word-limit />
      </ElFormItem>
      <ElFormItem label="关联故事" prop="story">
        <ElSelect v-model="fields.story" placeholder="选择画中故事">
          <ElOption v-for="h in hotspots" :key="h.id" :label="h.title" :value="h.id" />
        </ElSelect>
      </ElFormItem>

      <ElFormItem label="笔记分类">
        <select aria-label="笔记分类" class="folder-select" v-model="fields.category">
          <option value="">未分类</option>
          <option v-for="c in museum.categories" :key="c.id" :value="c.id">
            {{ categoryPath(museum.categories, c.id) }}
          </option>
        </select>
      </ElFormItem>
      <ElFormItem label="正文" prop="body">
        <ElInput
          v-model="fields.body"
          type="textarea"
          :rows="7"
          placeholder="写笔记…"
          maxlength="1000"
          show-word-limit
        />
      </ElFormItem>
      <button class="btn dark">保存笔记</button>
    </ElForm>
  </Folio>
</template>
