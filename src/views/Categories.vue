<script setup>
import { ref, computed } from 'vue'
import { ElTree, ElDialog, ElInput } from 'element-plus'
import { useRouter } from 'vue-router'
import { useMuseum } from '../store'
import Folio from '../components/Folio.vue'
import { categoryPath, categoryTree } from '../library'
const museum = useMuseum(),
  router = useRouter()
const tree = computed(() => categoryTree(museum.categories, museum.notes))
const mode = ref(''),
  target = ref(null),
  label = ref(''),
  error = ref(''),
  input = ref()
const dialogTitle = { new: '新增分类', child: '新增子分类', rename: '重命名分类', delete: '删除分类' }
function open(action, item = null) {
  target.value = item
  label.value = action === 'rename' ? item.label : ''
  error.value = ''
  mode.value = action
}
function submit() {
  const item = target.value
  if (mode.value === 'delete') museum.deleteCategory(item.id)
  else {
    const id = mode.value === 'rename' ? item.id : ''
    const parent = mode.value === 'child' ? item.id : item?.parent || ''
    error.value = museum.saveCategory(id, parent, label.value)
    if (error.value) return
  }
  mode.value = ''
}
function filter(item) {
  router.push({ path: '/notes', query: { category: item.id } })
}
</script>
<template>
  <Folio title="分类管理">
    <template #actions>
      <RouterLink to="/notes">全部笔记</RouterLink>
      <button class="btn dark small" @click="open('new')">新增分类</button>
    </template>
    <section class="paper category-tree">
      <p>点击分类名称查看笔记，数量包含下级分类。</p>
      <ElTree
        node-key="id"
        :data="tree"
        default-expand-all
        :expand-on-click-node="false"
        @node-click="filter"
        empty-text="还没有分类，可以先建一个「建筑」或「舟船」。"
      >
        <template #default="{ data, node }">
          <div class="tree-line">
            <button class="tree-name" @click.stop="filter(data)" :title="data.label">
              {{ data.label }}（{{ data.count }}）
            </button>
            <div class="tree-options">
              <button v-if="node.level < 3" @click.stop="open('child', data)">加子类</button>
              <button @click.stop="open('rename', data)">改名</button>
              <button class="error" @click.stop="open('delete', data)">删除</button>
            </div>
          </div>
        </template>
      </ElTree>
      <button class="text-link" @click="filter({ id: 'none' })">
        未分类（{{ museum.notes.filter((n) => !n.category).length }}）
      </button>
    </section>
    <ElDialog
      :model-value="!!mode"
      :title="dialogTitle[mode]"
      width="min(92vw,460px)"
      @close="mode = ''"
      @opened="input?.focus()"
      align-center
    >
      <p v-if="mode === 'delete'">
        删除「{{ target.label }}」？子分类和笔记会移到{{
          target.parent
            ? '「' + categoryPath(museum.categories, target.parent) + '」'
            : '上一级，直属笔记归入未分类'
        }}，笔记内容保留。
      </p>
      <form v-else @submit.prevent="submit">
        <p v-if="mode === 'child'">上级分类　{{ target.label }}</p>
        <ElInput v-model="label" ref="input" maxlength="16" placeholder="分类名称" show-word-limit />
        <p v-if="error" role="alert" class="error">{{ error }}</p>
      </form>
      <template #footer>
        <button @click="mode = ''">取消</button>
        　
        <button class="btn dark small" @click="submit">
          {{ mode === 'delete' ? '确认删除' : '保存分类' }}
        </button>
      </template>
    </ElDialog>
  </Folio>
</template>
