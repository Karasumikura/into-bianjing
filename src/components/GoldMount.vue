<script setup>
// 波纹分成前后两组，沿各自的曲线等距排线。只装饰首页，不覆盖漫游用的原画。
const currents = Array.from({ length: 18 }, (_, i) => {
  const t = i / 17
  return (
    'M -30 ' +
    (50 + 85 * t) +
    ' C 140 ' +
    (210 - 30 * t) +
    ' 205 ' +
    (12 + 102 * t) +
    ' 376 ' +
    (102 + 36 * t) +
    ' S 616 ' +
    (171 - 48 * t) +
    ' 750 ' +
    (105 + 46 * t) +
    ' S 900 ' +
    (38 + 75 * t) +
    ' 1080 ' +
    (112 + 36 * t) +
    ' S 1290 ' +
    (114 - 95 * t) +
    ' 1490 ' +
    (50 + 93 * t)
  )
})
</script>
<template>
  <div aria-hidden="true" class="mount">
    <svg width="0" height="0" class="motifs">
      <defs>
        <g id="frame-turn" stroke="currentColor" fill="none" stroke-width="1">
          <path d="M1 92V1H92M6 69V32H20V20H32V6H69M11 48V37H25V25H37V11H48" />
          <path d="M7 27V7H27V15H15V27ZM11 11H19M11 11V19M33 1V15M1 33H15" />
          <path d="M29 31l2-2 2 2-2 2z M51 6l4-2 4 2-4 2z M6 51l-2 4 2 4 2-4z" fill="currentColor" />
          <path d="M1 70H4L1 82 M70 1V4L82 1" fill="currentColor" />
        </g>
        <g id="wish-cloud" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
          <path
            d="M1 56h54c19 0 22-19 8-19-11 0-10 13-2 11 5-1 3-6 0-5M12 51h37c-9-9-1-23 13-21 2-19 25-21 34-11 10-27 56-23 61 8 19-7 32 5 28 19h38m-14 5h-48c-19 0-19-20-6-20 11 0 10 13 3 13-7 0-5-9 0-6"
          />
          <path
            d="M77 56h65c-10-5-9-21 3-27-1-28-39-30-44-8 24-10 34 18 16 23-16 4-17-16-6-16 9 0 8 11 2 9m-31 8c13-8 23 10 6 11M66 34c2-14 16-21 30-9-7 16 6 24 15 25H98"
          />
          <path d="M23 62H185M125 68h110M32 46h-18m156-9c6 0 7 5 7 8M231 46h8M66 68h22" />
        </g>
      </defs>
    </svg>
    <div class="rule"></div>
    <svg v-for="n in 4" :key="n" :class="'turn turn-' + n" viewBox="0 0 94 94">
      <use href="#frame-turn" />
    </svg>
    <svg class="cloud above" viewBox="0 0 242 71"><use href="#wish-cloud" /></svg>
    <svg class="cloud below" viewBox="0 0 242 71"><use href="#wish-cloud" /></svg>
    <svg class="current" viewBox="0 0 1440 190" preserveAspectRatio="none">
      <defs>
        <linearGradient id="river-gilt">
          <stop stop-color="var(--silk-75)" />
          <stop offset=".19" stop-color="var(--silk-76)" stop-opacity=".5" />
          <stop offset=".37" stop-color="var(--ochre-47)" />
          <stop offset=".58" stop-color="var(--silk-77)" stop-opacity=".33" />
          <stop offset=".81" stop-color="var(--silk-78)" />
          <stop offset="1" stop-color="var(--silk-79)" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#river-gilt)">
        <path
          v-for="(d, i) in currents"
          :key="i"
          :d="d"
          :stroke-width="i % 8 === 0 ? 1.1 : 0.6"
          :opacity="i % 8 === 0 ? 0.9 : 0.55"
        />
        <path :d="currents[3]" stroke-dasharray="1 7" stroke-width="2" class="floating-gold" />
      </g>
    </svg>
  </div>
</template>
<style scoped>
.mount {
  inset: 0;
  position: absolute;
  pointer-events: none;
  z-index: 1;
  --inset-line: 16px;
  color: var(--silk-80);
}
.motifs,
.rule,
.turn,
.cloud,
.current {
  position: absolute;
}
.rule {
  inset: var(--inset-line);
  border: 1px solid var(--glaze-85);
}
.turn {
  width: 86px;
  height: 86px;
  opacity: 0.9;
}
.turn-1,
.turn-2 {
  top: var(--inset-line);
}
.turn-3,
.turn-4 {
  bottom: var(--inset-line);
}
.turn-1,
.turn-3 {
  left: var(--inset-line);
}
.turn-2,
.turn-4 {
  right: var(--inset-line);
}
.turn-2 {
  transform: scaleX(-1);
}
.turn-3 {
  transform: scaleY(-1);
}
.turn-4 {
  transform: scale(-1);
}
.cloud {
  stroke-width: 1;
  opacity: 0.38;
}
.above {
  top: 8%;
  width: 19%;
  left: 32%;
}
.below {
  bottom: 13%;
  left: 46%;
  width: 16%;
  transform: scaleX(-1);
  opacity: 0.26;
}
.current {
  bottom: -3%;
  left: 0;
  width: 100%;
  height: 30%;
  opacity: 0.6;
  mask-image: linear-gradient(90deg, var(--glaze-22) 16%, black 31% 74%, var(--glaze-22) 87%);
}
.floating-gold {
  animation: flow 18s linear infinite;
}
@keyframes flow {
  to {
    stroke-dashoffset: -160;
  }
}
@media (max-width: 700px) {
  .mount {
    --inset-line: 9px;
  }
  .turn {
    width: 50px;
    height: 50px;
  }
  .above {
    width: 29%;
    left: 54%;
    top: 4.6%;
  }
  .below {
    width: 38%;
    left: 8%;
    bottom: 17%;
  }
  .current {
    width: 175%;
    height: 21%;
  }
}
</style>
