<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
const props = defineProps({ enabled: Boolean, density: { type: Number, default: 40 } })
const canvas = ref(null)
let ctx,
  frame,
  observer,
  width = 1,
  height = 1,
  particles = [],
  ripples = [],
  visible = true,
  previous = 0
function resize() {
  const box = canvas.value.getBoundingClientRect()
  width = box.width
  height = box.height
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.value.width = width * ratio
  canvas.value.height = height * ratio
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  particles = Array.from({ length: props.density }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.4 + Math.random() * 1.5,
    v: 0.06 + Math.random() * 0.25,
    phase: Math.random() * Math.PI * 2,
  }))
}
function move(e) {
  if (!props.enabled || !visible) return
  const rect = canvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left,
    y = e.clientY - rect.top
  const last = ripples.at(-1)
  if (last && e.type === 'pointermove' && Math.hypot(last.x - x, last.y - y) < 26) return
  if (ripples.length >= 14) ripples.shift()
  ripples.push({ x, y, r: 0, life: 1 })
}
const paperColors = getComputedStyle(document.documentElement)
const dust = paperColors.getPropertyValue('--dust-rgb')
const wave = paperColors.getPropertyValue('--wave-rgb')
function animate(time) {
  frame = requestAnimationFrame(animate)
  if (!visible || !props.enabled || time - previous < 32) return
  previous = time
  ctx.clearRect(0, 0, width, height)
  for (const p of particles) {
    p.x += p.v
    p.y += Math.sin(time * 0.0003 + p.phase) * 0.13
    if (p.x > width + 5) p.x = -5
    ctx.beginPath()
    ctx.fillStyle = 'rgba(' + dust + ',' + (0.1 + Math.sin(time * 0.001 + p.phase) * 0.08) + ')'
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ripples = ripples.filter((p) => p.life > 0)
  for (const p of ripples) {
    p.r += 1.3
    p.life -= 0.024
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(' + wave + ',' + Math.max(0, p.life) * 0.52 + ')'
    ctx.lineWidth = 1.1
    ctx.ellipse(p.x, p.y, p.r, p.r * 0.4, -0.15, 0, Math.PI * 2)
    ctx.stroke()
  }
}
watch(
  () => props.enabled,
  (enabled) => {
    if (!enabled) {
      ripples = []
      ctx?.clearRect(0, 0, width, height)
    }
  },
)
onMounted(() => {
  ctx = canvas.value.getContext('2d')
  resize()
  observer = new ResizeObserver(resize)
  observer.observe(canvas.value)
  canvas.value.parentElement.addEventListener('pointermove', move)
  canvas.value.parentElement.addEventListener('pointerdown', move)
  document.addEventListener('visibilitychange', visibility)
  frame = requestAnimationFrame(animate)
})
function visibility() {
  visible = !document.hidden
}
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  canvas.value?.parentElement?.removeEventListener('pointermove', move)
  canvas.value?.parentElement?.removeEventListener('pointerdown', move)
  document.removeEventListener('visibilitychange', visibility)
})
</script>
<template><canvas ref="canvas" class="ink-atmosphere" aria-hidden="true"></canvas></template>
<style scoped>
.ink-atmosphere {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
  mix-blend-mode: screen;
}
</style>
