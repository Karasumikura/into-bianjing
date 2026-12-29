// 分类编号只用于关联。改名不会改变旧笔记中的分类编号。
export function categoryTree(categories, notes, parent = '') {
  return categories
    .filter((c) => c.parent === parent)
    .map((c) => {
      const children = categoryTree(categories, notes, c.id)
      const count =
        notes.filter((n) => n.category === c.id).length + children.reduce((sum, item) => sum + item.count, 0)
      return { ...c, children, count }
    })
}
export function descendants(categories, id) {
  const ids = new Set([id])
  for (const current of ids) {
    for (const c of categories) if (c.parent === current) ids.add(c.id)
  }
  return ids
}
export function categoryPath(categories, id) {
  const labels = []
  let current = categories.find((c) => c.id === id)
  while (current) {
    labels.unshift(current.label)
    current = categories.find((c) => c.id === current.parent)
  }
  return labels.join(' / ') || '未分类'
}
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function recentDays(n, now = new Date()) {
  return Array.from({ length: n }, (_, i) =>
    dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n + 1 + i)),
  )
}
