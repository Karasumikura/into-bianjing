<script setup>
import { useRouter } from 'vue-router'
import { ArrowUpRight, ArrowRight, Play, Landmark, Ship, Users, Store } from 'lucide-vue-next'
import { chapters, hotspots, routes } from '../data'
import { useMuseum } from '../store'
import GoldMount from '../components/GoldMount.vue'
import InkAtmosphere from '../components/InkAtmosphere.vue'
const asset = (path) => import.meta.env.BASE_URL + path
const router = useRouter(),
  museum = useMuseum()
function go(path) {
  router.push(path)
}
const icons = { users: Users, landmark: Landmark, store: Store, ship: Ship }
</script>
<template>
  <main class="home-page">
    <section class="hero page-entrance">
      <div class="hero-art">
        <img :src="asset('art/hero.webp')" alt="张择端清明上河图虹桥区域高清画卷" fetchpriority="high" />
        <div class="hero-shade"></div>
      </div>
      <GoldMount />
      <div class="float-leaf leaf-one"></div>
      <div class="float-leaf leaf-two"></div>
      <div class="float-leaf leaf-three"></div>
      <InkAtmosphere :enabled="museum.settings.motion" :density="55" />
      <div class="hero-copy">
        <div class="eyebrow light">
          <span class="tiny-line"></span>
          北宋　张择端
        </div>
        <!-- prettier-ignore -->
        <h1 aria-label="入画汴京">入画<span>汴京</span></h1>
        <figure class="painting-verse">
          <blockquote>虹桥影落浪花里，捩舵撇蓬俱有神。</blockquote>
          <figcaption>
            <a
              href="https://img.dpm.org.cn/Uploads/File/2018/06/04/u5b150c65d4a66.pdf#page=19"
              target="_blank"
              rel="noopener"
            >
              明 · 李东阳《题清明上河图》
              <ArrowUpRight :size="13" />
            </a>
          </figcaption>
        </figure>
        <div class="hero-buttons">
          <button class="btn primary" @click="go('/scroll')">
            展开画卷
            <ArrowUpRight :size="18" />
          </button>
          <button class="btn ghost" @click="go('/scroll?tour=1')">
            <span class="play-circle"><Play :size="13" fill="currentColor" /></span>
            自动导览
          </button>
        </div>
        <div class="hero-credit">
          <span class="credit-dot"></span>
          《清明上河图》
          <span class="credit-divider">/</span>
          故宫博物院藏
        </div>
      </div>
      <div class="hero-side">
        <span>清明上河图卷</span>
        <span class="vertical-line"></span>
        <span class="side-number">北宋</span>
      </div>
      <div class="hero-bottom">
        <span>虹桥局部</span>
        <button @click="go('/scroll?overview=1')">
          查看全卷
          <ArrowRight :size="16" />
        </button>
      </div>
      <span class="hero-stamp" aria-hidden="true">
        入画
        <br />
        汴京
      </span>
    </section>

    <section class="artwork-strip page-entrance">
      <div class="strip-intro">
        <span class="mini-seal">宋</span>
        <div>
          <h2>清明上河图卷</h2>
          <p>绢本淡设色　纵 24.8 厘米，横 528 厘米</p>
        </div>
      </div>
      <div class="strip-stat">
        <strong>{{ chapters.length }}</strong>
        <span>段</span>
      </div>
      <div class="strip-stat">
        <strong>{{ hotspots.length }}</strong>
        <span>处讲解</span>
      </div>
      <div class="strip-stat">
        <strong>{{ routes.length }}</strong>
        <span>个主题</span>
      </div>
      <button class="strip-more" @click="go('/about')">
        关于这幅画
        <ArrowUpRight :size="17" />
      </button>
    </section>

    <section class="section-wrap chapter-section page-entrance">
      <div class="section-heading">
        <div><h2>分段看画</h2></div>
        <button class="text-link" @click="go('/scroll')">
          长卷漫游
          <ArrowRight :size="17" />
        </button>
      </div>
      <div class="chapter-grid">
        <button
          v-for="(ch, i) in chapters"
          :key="ch.id"
          class="chapter-card"
          @click="go('/scroll?chapter=' + ch.id)"
        >
          <div class="chapter-image">
            <img :src="asset('art/' + ch.image + '.webp')" :alt="ch.title + '画卷局部'" loading="lazy" />
            <span class="chapter-tag">{{ ch.tag }}</span>
            <span class="chapter-arrow"><ArrowUpRight :size="20" /></span>
          </div>
          <div class="chapter-caption">
            <span class="chapter-no">0{{ i + 1 }}</span>
            <div>
              <h3>{{ ch.title }}</h3>
              <p>{{ ch.subtitle }}</p>
            </div>
          </div>
        </button>
      </div>
    </section>

    <section class="section-wrap route-home page-entrance">
      <div class="route-intro">
        <h2>画中人和物</h2>
        <figure class="note-from-scroll">
          <blockquote>本工其界画，尤嗜于舟车、市桥、郭径，别成家数也。</blockquote>
          <figcaption>
            <a href="https://www.dpm.org.cn/explode/others/208702.html" target="_blank" rel="noopener">
              金 · 张著《清明上河图》跋
              <ArrowUpRight :size="13" />
            </a>
          </figcaption>
        </figure>
        <button class="text-link" @click="go('/explore')">
          全部讲解
          <ArrowRight :size="17" />
        </button>
      </div>
      <div class="route-home-grid">
        <button
          v-for="r in routes"
          :key="r.id"
          class="route-mini"
          @click="go({ path: '/explore', query: { kind: r.id } })"
        >
          <span class="route-icon" :style="{ color: r.color }">
            <component :is="icons[r.icon]" :size="23" />
          </span>
          <div>
            <h3>{{ r.title }}</h3>
            <p>{{ r.sub }}</p>
          </div>
          <ArrowUpRight :size="17" />
        </button>
      </div>
    </section>
    <section class="discovery-banner section-wrap page-entrance">
      <div class="banner-stamp">寻</div>
      <div>
        <h2>汴京寻宝</h2>
        <p>读完虹桥的三处讲解，可得一枚印章。</p>
      </div>
      <button class="btn primary" @click="go('/quests')">
        去集印
        <ArrowUpRight :size="18" />
      </button>
    </section>
    <footer class="footer section-wrap">
      <span>入画汴京</span>
      <button @click="go('/about')">
        画作说明与出处
        <ArrowUpRight :size="13" />
      </button>
      <span class="footer-date">张择端《清明上河图》</span>
    </footer>
  </main>
</template>
