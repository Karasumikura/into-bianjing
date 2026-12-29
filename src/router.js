import { createRouter, createWebHashHistory } from 'vue-router'
import { useMuseum } from './store'
import Home from './views/Home.vue'
import Scroll from './views/Scroll.vue'
import Explore from './views/Explore.vue'
import Quests from './views/Quests.vue'
import Collection from './views/Collection.vue'
import Story from './views/Story.vue'
import Search from './views/Search.vue'
import Stats from './views/Stats.vue'
import Categories from './views/Categories.vue'
import NoteDetail from './views/NoteDetail.vue'
import Notes from './views/Notes.vue'
import Editor from './views/Editor.vue'
import Profile from './views/Profile.vue'
import Login from './views/Login.vue'
import Settings from './views/Settings.vue'
import About from './views/About.vue'
import Missing from './views/Missing.vue'

const member = { requiresAuth: true, tab: 'collection' }
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, saved) {
    return saved || (to.path === from.path ? false : { top: 0 })
  },
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/scroll', name: 'scroll', component: Scroll },
    { path: '/explore', name: 'explore', component: Explore },
    { path: '/quests', name: 'quests', component: Quests },
    { path: '/collection', name: 'collection', component: Collection },
    { path: '/story/:id', component: Story, meta: { tab: 'explore' } },
    { path: '/search', component: Search, meta: { tab: 'explore' } },
    { path: '/stats', component: Stats, meta: { tab: 'quests' } },
    { path: '/notes', component: Notes, meta: member },
    { path: '/notes/categories', component: Categories, meta: member },
    { path: '/notes/:id', component: NoteDetail, meta: member },
    { path: '/notes/new', component: Editor, meta: member },
    { path: '/notes/:id/edit', component: Editor, meta: member },
    { path: '/profile', component: Profile, meta: { requiresAuth: true } },
    { path: '/login', component: Login },
    { path: '/settings', component: Settings },
    { path: '/about', component: About },
    { path: '/:pathMatch(.*)*', component: Missing },
  ],
})
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !useMuseum().user) return { path: '/login', query: { redirect: to.fullPath } }
})
export default router
