<script setup lang="ts">
// Site footer frame: a full-bleed rule with crosshairs, then one row between
// the page rails. The row's content is yours (default slot); a
// <span class="wf-footer-brand"> on the left reads as the site's mark.
// Typically placed in the default theme's `layout-bottom` slot.
</script>

<template>
  <footer class="wf-footer">
    <div class="wf-footer-inner">
      <div class="wf-rule"></div>
      <div class="wf-footer-row">
        <slot />
      </div>
    </div>
  </footer>
</template>
