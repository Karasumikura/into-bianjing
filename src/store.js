import { defineStore } from 'pinia'
import { hotspots, chapters, routes } from './data'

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
    settings: { motion: true, atmosphere: 'day', pageSize: 5, ...saved.settings, sound: false },
    users: saved.users || ['汴京访客'],
    user: saved.user || '',
    entries: saved.entries || [],
    statsKind: '',
    writeFailed: false,
  }),
  getters: {
    notes: (state) => state.entries.filter((n) => n.owner === state.user),
    statsStories: (state) => hotspots.filter((h) => !state.statsKind || h.kind === state.statsKind),
  },
  actions: {
    save() {
      const { favorites, visited, quizBest, settings, users, user, entries } = this
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ favorites, visited, quizBest, settings, users, user, entries }),
        )
        this.writeFailed = false
      } catch {
        this.writeFailed = true
      }
    },
    visit(id) {
      if (!this.visited.includes(id)) {
        this.visited.push(id)
        this.save()
      }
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
