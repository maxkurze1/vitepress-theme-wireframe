<script setup lang="ts">
// 404 page inside the frame. The default theme's NotFound has no .wf-page,
// so the page had no rails and the nav did not line up with them; this is
// the same page as a railed one. Place it in the default theme's `not-found`
// layout slot.
//
// Texts come from themeConfig.notFound like the default theme's (code,
// title, quote, linkText, linkLabel); slots replace them:
//   #title    the heading
//   default   below the heading (instead of the quote)
//   #actions  below the rule (instead of the link home)
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { theme, site, localeIndex } = useData()
const nf = computed(() => theme.value.notFound ?? {})
const home = computed(() => withBase(site.value.locales?.[localeIndex.value]?.link ?? '/'))
</script>

<template>
  <div class="wf-page wf-links wf-notfound">
    <section class="wf-hero">
      <div class="wf-kicker">{{ nf.code ?? '404' }}</div>
      <h1><slot name="title">{{ nf.title ?? 'Page not found' }}</slot></h1>
      <slot>
        <p class="wf-lead">
          {{ nf.quote ?? "But if you don't change your direction, and if you keep looking, you may end up where you are heading." }}
        </p>
      </slot>
    </section>
    <div class="wf-rule"></div>
    <section class="wf-section wf-notfound-actions">
      <slot name="actions">
        <a class="wf-btn" :href="home" :aria-label="nf.linkLabel ?? 'go to home'">
          ← {{ nf.linkText ?? 'Take me home' }}
        </a>
      </slot>
    </section>
  </div>
</template>
