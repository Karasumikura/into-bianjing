<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  X,
  BookOpen,
  RotateCcw,
  Check,
  CheckCircle2,
  Landmark,
  Ship,
  Users,
  Store,
  Award,
} from 'lucide-vue-next'
import { hotspots, routes, questions } from '../data'
import { useMuseum } from '../store'
import { useModal } from '../modal'
const router = useRouter(),
  museum = useMuseum()
const go = (path) => router.push(path)
const icons = { users: Users, landmark: Landmark, store: Store, ship: Ship }
const quizOpen = ref(false),
  quizIndex = ref(0),
  answer = ref(null),
  quizScore = ref(0),
  quizDone = ref(false)
const progress = computed(() => Math.round((museum.visited.length / hotspots.length) * 100))
const earned = computed(() => [
  { name: '初入汴京', condition: '读过一篇讲解', done: museum.visited.length >= 1 },
  {
    name: '虹桥一印',
    condition: '读完虹桥的三篇讲解',
    done: hotspots.filter((h) => h.chapter === 2).every((h) => museum.visited.includes(h.id)),
  },
  { name: '看图识物', condition: '问答答对至少四题', done: museum.quizBest >= 4 },
  { name: '全卷通读', condition: '读完全部讲解', done: museum.visited.length === 15 },
])
function beginQuiz() {
  quizOpen.value = true
  quizIndex.value = 0
  answer.value = null
  quizScore.value = 0
  quizDone.value = false
}
function pickAnswer(index) {
  if (answer.value !== null) return
  answer.value = index
  if (index === questions[quizIndex.value].correct) quizScore.value++
}
function nextQuestion() {
  if (quizIndex.value === questions.length - 1) {
    quizDone.value = true
    museum.score(quizScore.value)
  } else {
    quizIndex.value++
    answer.value = null
  }
}
useModal(quizOpen, () => (quizOpen.value = false))
</script>
<template>
  <main class="content-page section-wrap page-entrance">
    <div class="page-top">
      <div>
        <h1>汴京寻宝</h1>
      </div>
      <RouterLink class="progress-pill" to="/stats">
        探索统计 →
        <Award :size="16" />
        {{ earned.filter((x) => x.done).length }} 枚印章
      </RouterLink>
    </div>
    <section class="quest-hero">
      <div>
        <h2>虹桥集印</h2>
        <p>读过木桥、漕船和伞摊的讲解，就能得到这枚印章。</p>
        <button class="btn primary" @click="go('/scroll')">
          去虹桥
          <ArrowUpRight :size="17" />
        </button>
      </div>
      <div class="progress-ring" :style="{ '--progress': progress + '%' }">
        <div>
          <strong>
            {{ progress }}
            <small>%</small>
          </strong>
          <span>{{ museum.visited.length }} / 15 个故事</span>
        </div>
      </div>
    </section>
    <div class="section-heading">
      <div>
        <h2>集印</h2>
      </div>
      <span class="muted"></span>
    </div>
    <div class="seals-grid">
      <article v-for="seal in earned" :key="seal.name" class="seal-card" :class="{ earned: seal.done }">
        <div class="seal-art">
          <span>
            {{ seal.name.slice(0, 2) }}
            <br />
            {{ seal.name.slice(2) }}
          </span>
        </div>
        <h3>{{ seal.name }}</h3>
        <p>{{ seal.condition }}</p>
        <small>
          <CheckCircle2 v-if="seal.done" :size="14" />
          {{ seal.done ? '已获得' : '待解锁' }}
        </small>
      </article>
    </div>
    <section class="quiz-invite">
      <span class="quiz-icon"><BookOpen :size="35" /></span>
      <div>
        <h2>看画问答</h2>
        <p>共五题，最高分 {{ museum.quizBest }} / 5。</p>
      </div>
      <button class="btn dark" @click="beginQuiz">
        开始答题
        <ArrowRight :size="17" />
      </button>
    </section>
    <section class="task-list">
      <h2>阅读进度</h2>
      <button v-for="r in routes" :key="r.id" @click="go({ path: '/explore', query: { kind: r.id } })">
        <component :is="icons[r.icon]" :size="21" />
        <span>
          {{ r.title }}
          <small>{{ r.sub }}</small>
        </span>
        <strong>
          {{ hotspots.filter((h) => h.kind === r.id && museum.visited.includes(h.id)).length }}/{{
            hotspots.filter((h) => h.kind === r.id).length
          }}
        </strong>
        <ChevronRight :size="18" />
      </button>
    </section>
  </main>
  <Transition name="modal">
    <div v-if="quizOpen" class="modal-backdrop" @click.self="quizOpen = false">
      <section class="simple-modal quiz-modal" role="dialog" aria-modal="true" aria-label="汴京知识问答">
        <button class="close-modal" @click="quizOpen = false" aria-label="关闭问答"><X :size="20" /></button>
        <template v-if="!quizDone">
          <div class="eyebrow">第 {{ quizIndex + 1 }} 题，共 5 题</div>
          <div class="quiz-progress">
            <i v-for="i in 5" :key="i" :class="{ active: i <= quizIndex + 1 }"></i>
          </div>
          <h2>{{ questions[quizIndex].title }}</h2>
          <button
            v-for="(option, i) in questions[quizIndex].options"
            :key="option"
            class="quiz-option"
            :class="{
              chosen: answer === i,
              correct: answer !== null && i === questions[quizIndex].correct,
              wrong: answer === i && i !== questions[quizIndex].correct,
            }"
            :disabled="answer !== null"
            @click="pickAnswer(i)"
          >
            <span>{{ String.fromCharCode(65 + i) }}</span>
            {{ option }}
            <Check v-if="answer !== null && i === questions[quizIndex].correct" :size="17" />
          </button>
          <div v-if="answer !== null" class="quiz-explanation">
            <strong>
              {{
                answer === questions[quizIndex].correct
                  ? '答对了'
                  : '正确答案是 ' + questions[quizIndex].options[questions[quizIndex].correct]
              }}
            </strong>
            <p>{{ questions[quizIndex].reason }}</p>
            <button class="btn dark" @click="nextQuestion">
              {{ quizIndex === 4 ? '查看成绩' : '下一题' }}
              <ArrowRight :size="16" />
            </button>
          </div>
        </template>
        <template v-else>
          <div class="quiz-result">
            <Award :size="48" />

            <h2>本次得分</h2>
            <strong>
              {{ quizScore }}
              <small>/ 5</small>
            </strong>
            <p>
              {{ quizScore >= 4 ? '「看图识物」印章已收下。' : '答对四题可获「看图识物」印章。' }}
            </p>
            <button class="btn dark" @click="quizOpen = false">
              结束答题
              <Check :size="17" />
            </button>
            <button class="text-link" @click="beginQuiz">
              再试一次
              <RotateCcw :size="14" />
            </button>
          </div>
        </template>
      </section>
    </div>
  </Transition>
</template>
