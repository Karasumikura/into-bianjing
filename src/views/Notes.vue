<script setup>
import { computed, ref } from 'vue'
import { ElTable, ElTableColumn, ElPagination, ElDialog, ElInput, ElTabs, ElTabPane } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useMuseum, cleanQuery, readFilters } from '../store'
import { hotspots, routes } from '../data'
import { categoryPath, descendants } from '../library'
import Folio from '../components/Folio.vue'
const museum = useMuseum(),
  router = useRouter(),
  route = useRoute()
const selected = ref(null),
  deleting = ref(false)
const stories = Object.fromEntries(hotspots.map((h) => [h.id, h]))
const filters = computed(() => readFilters(route.query))
const folder = computed(() => museum.categories.find((c) => c.id === route.query.category))
const allowed = computed(() => (folder.value ? descendants(museum.categories, folder.value.id) : null))
const results = computed(() =>
  museum.notes.filter((n) => {
    if (allowed.value && !allowed.value.has(n.category)) return false
    if (route.query.category === 'none' && n.category) return false
    const story = stories[n.story],
      { q, kind } = filters.value
    return (!kind || story.kind === kind) && (n.title + n.body + story.title).includes(q.trim())
  }),
)
const size = computed(() => museum.settings.pageSize)
const page = computed(() =>
  Math.min(
    Math.max(1, parseInt(route.query.page) || 1),
    Math.max(1, Math.ceil(results.value.length / size.value)),
  ),
)
const rows = computed(() => results.value.slice((page.value - 1) * size.value, page.value * size.value))
function update(patch) {
  router.replace({
    path: '/notes',
    query: cleanQuery({
      q: filters.value.q,
      kind: filters.value.kind,
      category: route.query.category,
      ...patch,
    }),
  })
}
function openNote(n, remove = false) {
  selected.value = n
  deleting.value = remove
}
function remove() {
  museum.removeNote(selected.value.id)
  selected.value = null
  update({ page: page.value })
}
</script>
<template>
  <Folio title="鉴赏笔记">
    <template #actions>
      <RouterLink to="/notes/categories">分类管理</RouterLink>
      <RouterLink to="/settings">分页设置</RouterLink>
      <RouterLink
        class="btn dark small"
        :to="{ path: '/notes/new', query: { category: route.query.category } }"
      >
        新建笔记 ＋
      </RouterLink>
    </template>
    <div class="paper ledger">
      <div class="ledger-head">
        <h2>{{ museum.user }}的手记</h2>
        <ElInput
          :model-value="filters.q"
          @update:model-value="(q) => update({ q })"
          clearable
          placeholder="搜索标题、故事或正文"
        />
      </div>
      <p v-if="folder || route.query.category === 'none'" class="category-filter">
        {{ categoryPath(museum.categories, folder?.id) }}　
        <button @click="update({ category: undefined })">清除分类 ×</button>
      </p>
      <ElTabs
        :model-value="filters.kind || 'all'"
        @update:model-value="(kind) => update({ kind: kind === 'all' ? '' : kind })"
      >
        <ElTabPane name="all" label="全部" />
        <ElTabPane v-for="r in routes" :key="r.id" :name="r.id" :label="r.id" />
      </ElTabs>
      <ElTable :data="rows" row-key="id" empty-text="暂无符合条件的笔记">
        <ElTableColumn label="标题" min-width="120">
          <template #default="{ row }">
            <RouterLink class="note-title" :to="{ path: '/notes/' + row.id, query: route.query }">
              {{ row.title }}
            </RouterLink>
          </template>
        </ElTableColumn>
        <ElTableColumn label="分类" min-width="112" show-overflow-tooltip>
          <template #default="{ row }">{{ categoryPath(museum.categories, row.category) }}</template>
        </ElTableColumn>
        <ElTableColumn label="画中故事" min-width="115">
          <template #default="{ row }">
            <RouterLink :to="'/story/' + row.story">{{ stories[row.story].title }} ↗</RouterLink>
          </template>
        </ElTableColumn>
        <ElTableColumn label="最近修改" width="130">
          <template #default="{ row }">{{ new Date(row.updated).toLocaleDateString('zh-CN') }}</template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="146" fixed="right">
          <template #default="{ row }">
            <RouterLink :to="{ path: '/notes/' + row.id + '/edit', query: route.query }">编辑</RouterLink>
            <button @click="openNote(row)">预览</button>
            <button class="error" @click="openNote(row, true)">删除</button>
          </template>
        </ElTableColumn>
      </ElTable>
      <div class="ledger-foot">
        <span>共 {{ results.length }} 篇</span>
        <ElPagination
          :current-page="page"
          :page-size="size"
          :total="results.length"
          :pager-count="5"
          layout="prev,pager,next"
          @current-change="(p) => update({ page: p })"
        />
      </div>
    </div>
    <ElDialog
      :model-value="!!selected"
      @close="selected = null"
      :title="deleting ? '删除笔记' : selected?.title"
      width="min(92vw,540px)"
      align-center
    >
      <template v-if="selected">
        <p v-if="deleting">确定删除《{{ selected.title }}》吗？删除后无法恢复。</p>
        <p v-else class="note-body">{{ selected.body }}</p>
      </template>
      <template #footer>
        <button @click="selected = null">{{ deleting ? '取消' : '关闭' }}</button>
        　
        <button v-if="deleting" class="btn dark small" @click="remove">确认删除</button>
      </template>
    </ElDialog>
  </Folio>
</template>
