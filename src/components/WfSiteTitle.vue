<script setup lang="ts">
// Nav bar title: the full site name (site description) while the page is
// scrolled to the very top, collapsing into its acronym (site title) as soon
// as the reader scrolls. Use with `themeConfig.siteTitle: false`.
// Capitalised words keep their initial; everything else (the rest of each
// word, the small words "of"/"and", the spaces) folds away.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { gsap } from 'gsap'

const { site } = useData()
const full = computed(() => site.value.description)
const short = computed(() => site.value.title)

const words = computed(() =>
  full.value.split(/\s+/).map(w =>
    /^[A-Z]/.test(w) ? { init: w[0], rest: w.slice(1) } : { init: '', rest: w }
  )
)

const root = ref<HTMLElement | null>(null)
let mm: gsap.MatchMedia | null = null

onMounted(async () => {
  // Measure the expanded widths only once the web font is in.
  await document.fonts?.ready
  const el = root.value
  if (!el) return

  mm = gsap.matchMedia()
  mm.add(
    { wide: '(min-width: 1024px)', reduce: '(prefers-reduced-motion: reduce)' },
    ctx => {
      const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean }
      if (!wide) return // narrow screens only ever show the acronym (CSS)

      const rests = el.querySelectorAll('.st-rest')
      const folding = el.querySelectorAll('.st-rest, .st-gap') // in reading order
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
      tl.to(folding, { width: 0, duration: 0.6, stagger: { each: 0.02, from: 'end' } }, 0)
        .to(rests, { opacity: 0, duration: 0.3, ease: 'power1.out', stagger: { each: 0.02, from: 'end' } }, 0)
      if (reduce) tl.timeScale(100)

      const collapsed = () => window.scrollY > 4
      tl.progress(collapsed() ? 1 : 0)

      const onScroll = () => (collapsed() ? tl.play() : tl.reverse())
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    },
    el
  )
})

onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <span ref="root" class="st" :aria-label="`${short}: ${full}`" :title="full">
    <span class="st-short" aria-hidden="true">{{ short }}</span>
    <span class="st-full" aria-hidden="true">
      <template v-for="(w, i) in words" :key="i">
        <span v-if="i" class="st-gap">&nbsp;</span><span v-if="w.init" class="st-init">{{ w.init }}</span><span class="st-rest">{{ w.rest }}</span>
      </template>
    </span>
  </span>
</template>

<style scoped>
.st { display: inline-flex; white-space: nowrap; letter-spacing: -0.01em; }
.st-init { color: var(--vp-c-text-1); }
.st-rest,
.st-gap {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
  white-space: pre;
}
.st-rest { color: var(--vp-c-text-1); }

/* Below 1024px there is no room for the full name: show the acronym. */
.st-full { display: none; }
@media (min-width: 1024px) {
  .st-short { display: none; }
  .st-full { display: inline; }
}
</style>
