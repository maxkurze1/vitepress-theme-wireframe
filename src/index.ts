// vitepress-theme-wireframe: the default theme in a "wireframe" look.
//
//   // .vitepress/theme/index.ts
//   import Wireframe from 'vitepress-theme-wireframe'
//   export default { extends: Wireframe }
//
// and wrap .vitepress/config with withWireframe() from
// 'vitepress-theme-wireframe/config'. See README.md.
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './styles/index.css'
import WfFooter from './components/WfFooter.vue'
import WfSiteTitle from './components/WfSiteTitle.vue'
import WfNotFound from './components/WfNotFound.vue'

export { WfFooter, WfSiteTitle, WfNotFound }

export default {
  extends: DefaultTheme,
  enhanceApp({ router }) {
    if (typeof window === 'undefined') return
    const root = document.documentElement

    // Back / Forward: the browser restores the target page's scroll position
    // at once, while VitePress is still loading that page, so one frame of
    // the old page showed at the new position. VitePress keeps the positions
    // in history.state and restores them itself after the swap; the
    // browser's own restoration is only needed for a reload (or a visit from
    // another site), so it is switched back on while the page is left.
    history.scrollRestoration = 'manual'
    window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto' })
    window.addEventListener('pageshow', () => { history.scrollRestoration = 'manual' })

    // html.wf-entering from the moment a new page is loaded until its
    // content has faded in (frame.css, "page change"). onAfterPageLoad runs
    // right before the swap; the first call is the initial load, where the
    // server-rendered page is already on screen. (A site that sets its own
    // router.onAfterPageLoad must call the previous one.)
    let initial = true
    const afterPageLoad = router.onAfterPageLoad
    router.onAfterPageLoad = async href => {
      await afterPageLoad?.(href)
      if (initial) initial = false
      else root.classList.add('wf-entering')
    }
    const entered = (e: AnimationEvent) => {
      if (e.animationName === 'wf-page-enter') root.classList.remove('wf-entering')
    }
    document.addEventListener('animationend', entered)
    document.addEventListener('animationcancel', entered)

    // html.wf-sliding while the frame slides to a new width (tokens.css,
    // "Frame motion"): the new page's rules hide their crosshairs until the
    // rails arrive (frame.css). Several frame parts slide at once; the class
    // goes when the last one is done.
    let sliding = 0
    const isSlide = (e: TransitionEvent) => e.propertyName === '--wf-max-anim'
    document.addEventListener('transitionrun', e => {
      if (isSlide(e) && sliding++ === 0) root.classList.add('wf-sliding')
    })
    const done = (e: TransitionEvent) => {
      if (isSlide(e) && --sliding <= 0) {
        sliding = 0
        root.classList.remove('wf-sliding')
      }
    }
    document.addEventListener('transitionend', done)
    document.addEventListener('transitioncancel', done)
  },
} satisfies Theme
