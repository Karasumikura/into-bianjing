<script setup>
import Folio from '../components/Folio.vue'
const base = import.meta.env.BASE_URL
</script>
<template>
  <Folio title="关于这幅画">
    <div class="diptych">
      <img :src="base + 'art/market.webp'" alt="画卷中的市井街巷" />
      <article class="paper prose">
        <h2>北宋 · 张择端《清明上河图》</h2>
        <p>绢本淡设色，纵 24.8 厘米，横 528 厘米。故宫博物院藏。</p>
        <p>画中所绘为北宋都城汴京（今河南开封）东角子门内外及汴河两岸。卷后有金、元、明各代题跋。</p>
        <a
          class="text-link"
          href="https://www.dpm.org.cn/collection/paint/228226.html"
          target="_blank"
          rel="noopener"
        >
          故宫博物院藏品说明 ↗
        </a>
        <a
          class="text-link"
          href="https://www.thepaper.cn/newsDetail_forward_23508581"
          target="_blank"
          rel="noopener"
        >
          余辉谈《清明上河图》 ↗
        </a>
        <a
          class="text-link"
          href="https://img.dpm.org.cn/Uploads/File/2018/06/04/u5b150c65d4a66.pdf#page=17"
          target="_blank"
          rel="noopener"
        >
          故宫博物院院刊 · 卷后题跋释文 ↗
        </a>
        <a
          class="text-link"
          href="https://www.dpm.org.cn/explode/others/208702.html"
          target="_blank"
          rel="noopener"
        >
          故宫博物院 · 张著跋文考略 ↗
        </a>
        <a
          class="text-link"
          href="https://zh.wikisource.org/zh-hans/東京夢華錄/卷一"
          target="_blank"
          rel="noopener"
        >
          宋 · 孟元老《东京梦华录》卷一 ↗
        </a>
        <a
          class="text-link"
          href="https://commons.wikimedia.org/wiki/File:Alongtheriver_QingMing.jpg"
          target="_blank"
          rel="noopener"
        >
          画作来源 · Wikimedia Commons（公共领域）↗
        </a>
        <p>拖动长卷平移，双指缩放，点光标听讲解。点击书签即可收藏。登录后可在「我的藏阁」管理笔记和分类。</p>
        <div><RouterLink class="btn dark" to="/scroll">展开画卷 →</RouterLink></div>
      </article>
    </div>
  </Folio>
</template>
