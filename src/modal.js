import { watch, onBeforeUnmount, onMounted, nextTick } from 'vue'
export function useModal(open, close) {
  let previous
  const escape = (e) => {
    if (e.key === 'Escape' && open.value) close()
  }
  onMounted(() => window.addEventListener('keydown', escape))
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', escape)
    document.body.style.overflow = ''
  })
  watch(open, async (value) => {
    if (value) {
      previous = document.activeElement
      await nextTick()
      document.querySelector('.modal-backdrop button')?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      previous?.focus()
    }
  })
}
