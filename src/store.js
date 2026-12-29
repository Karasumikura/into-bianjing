import { defineStore } from 'pinia'
import { hotspots, chapters, routes } from './data'

import { dayKey, recentDays } from './library'
const key = 'bianjing-web-2'
function restore() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
const saved = restore()
export const useMuseum = defineStore('museum', {
  state: () => ({
    favorites: saved.favorites || [],
    visited: saved.visited || [],
    quizBest: saved.quizBest || 0,
    folders: saved.folders || [],
    readings: saved.readings || {},
    settings: {
      theme: 'light',
      motion: true,
      atmosphere: 'day',
      pageSize: 5,
      ...saved.settings,
      sound: false,
    },
    users: saved.users || ['汴京访客'],
    user: saved.user || '',
    entries: saved.entries || [],
    statsKind: '',
    writeFailed: false,
  }),
  getters: {
    categories: (state) => state.folders.filter((c) => c.owner === state.user),
    notes: (state) => state.entries.filter((n) => n.owner === state.user),
    statsStories: (state) => hotspots.filter((h) => !state.statsKind || h.kind === state.statsKind),
  },
  actions: {
    save() {
      const { favorites, visited, quizBest, settings, users, user, entries, folders, readings } = this
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ favorites, visited, quizBest, settings, users, user, entries, folders, readings }),
        )
        this.writeFailed = false
      } catch {
        this.writeFailed = true
      }
    },
    visit(id) {
      const today = dayKey()
      const ids = this.readings[today] || []
      if (!this.visited.includes(id)) this.visited.push(id)
      if (!ids.includes(id)) {
        this.readings[today] = [...ids, id]
        const cutoff = recentDays(30)[0]
        for (const day of Object.keys(this.readings)) if (day < cutoff) delete this.readings[day]
        this.save()
      }
    },
    saveCategory(id, parent, name) {
      const label = name.trim()
      if (!label || label.length > 16) return '请填写 1 至 16 个字符'
      if (this.categories.some((c) => c.parent === parent && c.id !== id && c.label === label))
        return '同级分类已存在'
      if (id) {
        const current = this.categories.find((c) => c.id === id)
        if (!current) return '分类不存在'
        current.label = label
      } else {
        if (parent && !this.categories.some((c) => c.id === parent)) return '上级分类不存在'
        this.folders.push({ owner: this.user, id: crypto.randomUUID(), parent, label })
      }
      this.save()
      return ''
    },
    deleteCategory(id) {
      const current = this.categories.find((c) => c.id === id)
      if (!current) return
      for (const note of this.notes) if (note.category === id) note.category = current.parent
      for (const child of this.categories.filter((c) => c.parent === id)) {
        const name = child.label
        let i = 2
        while (
          this.categories.some((c) => c.parent === current.parent && c.id !== id && c.label === child.label)
        ) {
          const suffix = ' (' + i++ + ')'
          child.label = name.slice(0, 16 - suffix.length) + suffix
        }
        child.parent = current.parent
      }
      this.folders = this.folders.filter((c) => c !== current)
      this.save()
    },
    favorite(id) {
      this.favorites = this.favorites.includes(id)
        ? this.favorites.filter((x) => x !== id)
        : [...this.favorites, id]
      this.save()
    },
    setting(name, value) {
      this.settings[name] = value
      this.save()
    },
    score(value) {
      this.quizBest = Math.max(this.quizBest, value)
      this.save()
    },
    login(name, register = false) {
      if (register && this.users.includes(name)) return '这个昵称已经注册，请直接登录'
      if (!register && !this.users.includes(name)) return '未找到此昵称，请先注册'
      if (register) this.users.push(name)
      this.user = name
      this.save()
    },
    logout() {
      this.user = ''
      this.save()
    },
    saveNote(id, fields) {
      const note = { ...fields, owner: this.user, updated: Date.now(), id: id || crypto.randomUUID() }
      this.entries = [note, ...this.entries.filter((n) => n.id !== id || n.owner !== this.user)]
      this.save()
    },
    removeNote(id) {
      this.entries = this.entries.filter((n) => n.id !== id || n.owner !== this.user)
      this.save()
    },
  },
})

export function readFilters(query) {
  const q = typeof query.q === 'string' ? query.q : ''
  const kind = routes.some((r) => r.id === query.kind) ? query.kind : ''
  const chapter = chapters.some((c) => c.id === query.chapter) ? query.chapter : ''
  const status = ['visited', 'new', 'saved'].includes(query.status) ? query.status : ''
  return { q, kind, chapter, status }
}
export function cleanQuery(query) {
  return Object.fromEntries(Object.entries(query).filter(([, v]) => v !== '' && v != null))
}
