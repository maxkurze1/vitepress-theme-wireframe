# vitepress-theme-wireframe

A "wireframe" / blueprint look for [VitePress](https://vitepress.dev), built on
the default theme. Content sits between two vertical hairline **rails**;
horizontal **rules** run from rail to rail and on to the window edges, with a
crosshair where they cross a rail. Square corners, no shadows, monospace caps
for labels, hatched fills on hover. Colour is reserved for one accent.

Everything the theme adds is prefixed: classes `wf-*`, CSS variables `--wf-*`.

## Install

```sh
pnpm add vitepress-theme-wireframe
# or, while working on the theme next to the site:
pnpm add vitepress-theme-wireframe@link:../VitePressWireframe
```

Peer dependencies: `vitepress` ^1.6, `vue` ^3.5, `gsap` ^3.12 (for the
collapsing site title).

`.vitepress/config.mts`:

```ts
import { defineConfig } from 'vitepress'
import { withWireframe } from 'vitepress-theme-wireframe/config'

export default defineConfig(withWireframe({
  title: 'ACME',                       // the acronym, shown once scrolled
  description: 'A Company Making Everything', // the full name, shown at the top
  themeConfig: { siteTitle: false },   // WfSiteTitle draws the title instead
}))
```

`withWireframe()` adds:

- a markdown hook that puts every page in the default **doc** layout into the
  frame: rendered in the `page` layout inside `.wf-page.wf-doc`, set like a
  printed sheet: the frame narrows to the text column (`--wf-doc-measure`),
  the left rail is the margin line and the margin column hangs outside it
  (`--wf-doc-margin`); every top-level `##` opens a numbered section, its
  number in the margin,
  and an optional `kicker:` in the frontmatter is shown above the title.
  Pages with a `layout:` of their own are left alone.
  With a `themeConfig.sidebar` the sidebar becomes a column of the frame
  (`--wf-side`, from 960px): left rail, sidebar, a middle rail, the page,
  right rail. The nav's title sits over the sidebar column, and the section
  numbers go above their headings (`src/styles/sidebar.css`);
- `vite.ssr.noExternal` for this package (it ships `.ts` / `.vue` sources);
- `vite.resolve.dedupe` for its peers, so a linked checkout uses the site's
  `vue` / `vitepress` / `gsap`.

`.vitepress/theme/index.ts`:

```ts
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import Wireframe, { WfFooter, WfNotFound, WfSiteTitle } from 'vitepress-theme-wireframe'

export default {
  extends: Wireframe,
  Layout: () => h(DefaultTheme.Layout, null, {
    'nav-bar-title-after': () => h(WfSiteTitle),
    'not-found': () => h(WfNotFound),
    'layout-bottom': () => h(WfFooter, null, () => [
      h('span', { class: 'wf-footer-brand' }, 'ACME'),
      h('span', '© 2026 ACME'),
    ]),
  }),
}
```

## Components

| Component     | What it is |
| ------------- | ---------- |
| `WfSiteTitle` | Nav bar title: the site `description` while the page is at the very top, folding into the `title` (acronym) as soon as the reader scrolls. Capitalised words keep their initial. Below 1024px only the acronym. |
| `WfNotFound`  | The 404 page in the frame (rails, nav aligned), with the texts of `themeConfig.notFound`. Slots: `#title`, default (below the title, replaces the quote), `#actions` (below that, replaces the link home). |
| `WfFooter`    | Footer frame: a rule with crosshairs, then one row between the rails. The row is the default slot; a `.wf-footer-brand` span on the left reads as the site mark. |

## Page building blocks

A hand-written page (`layout: page`) opts in with `.wf-page`:

```html
<div class="wf-page wf-links">
  <section class="wf-hero">
    <div class="wf-kicker">Lecture · Winter 2026/27</div>
    <h1>Title</h1>
    <p class="wf-lead">Intro.</p>
  </section>
  <div class="wf-rule"></div>
  <section class="wf-facts"> <div>…</div> <div>…</div> </section>
  <section class="wf-section">
    <div class="wf-section-head"><span class="wf-label"><b>[01]</b> Part</span></div>
    <h2>Heading</h2>
  </section>
  <div class="wf-table">

  | No. | Topic |
  | --- | ----- |

  </div>
</div>
```

| Class | |
| ----- | - |
| `.wf-page` | the frame: rails, padding, fills the window down to the footer; the nav aligns to it |
| `.wf-rule` | rail-to-rail rule with crosshairs, out to the window edges |
| `.wf-edges` | top/bottom lines of a rail-to-rail block, out to the window edges (see below) |
| `.wf-bleed` | a block from rail to rail (cancels the page padding) |
| `.wf-hero` | title area on a faint blueprint grid |
| `.wf-section`, `.wf-section-head` | a section and its label row |
| `.wf-kicker`, `.wf-label`, `.wf-lead`, `.wf-back`, `.wf-mono` | typography |
| `.wf-links` | quiet links (ink, hairline underline, accent on hover) |
| `.wf-facts` (+ `a.wf-fact-link`) | a row of up to four info cells sharing hairlines |
| `.wf-table` | rail-to-rail table, hairline rows, hatched hover |
| `.wf-band` | rail-to-rail grid of cells split by hairlines; `.wf-cell`, `.wf-panel`, `.wf-stack`, `.wf-split`, `.wf-tiles` inside; `.wf-loose` when the grid may leave empty slots |
| `.wf-panel`, `.wf-btn` (`.primary`), `.wf-code`, `.wf-toast` (`.good`, `.bad`) | primitives |
| `.wf-drop-panel` + `.wf-rule.wf-drop-rule`, `.wf-veil` | a panel hanging from the nav's bottom rule, rail to rail, closed by a rule with crosshairs; the page below the nav hatched out (`src/styles/drop.css`; the search box is one on wider screens) |

### How the frame is drawn

Rails, rules, crosshairs and edge lines stay on their pixel at any window
width and display scaling (100 %, 125 %, 150 %, 200 %) because they follow
a few rules (details in `src/styles/frame.css`):

- Every line is a real 1px `border`, which browsers snap to exactly one
  device pixel. No 1px background boxes, gradients, `border-image` or
  `clip-path`: those round differently at fractional scaling, so lines went
  missing, doubled up or landed a pixel off.
- `--wf-line` is opaque, so a line drawn twice on the same pixels looks like
  one line. Blocks that touch share a line (`.wf-rule + .wf-band` etc. drop
  the second one). Nothing overlaps by a `-1px` margin to share one: below
  100 % zoom a 1px border is widened to one device pixel but the margin is
  not, and the two lines land side by side. The hairlines between band cells
  are drawn once each: every cell draws its left edge and, as its `::before`,
  the line right above its top edge (so a cell's `::before` is the theme's;
  see `src/styles/band.css`). Rules paint above the content around them.
  Known gap: a `.wf-loose` band directly followed by a `.wf-rule` shows a
  double line between them (the cells' own bottom borders sit one row above
  the rule's). Not handled yet; the comment on `.wf-loose` in
  `src/styles/band.css` describes the cause and how to fix it.
- The rails are one overlay box per frame part (page, nav, footer), each
  placed with `--wf-gutter`, a whole number of px from the same formula.
  Rail-to-rail blocks run underneath the rails, so there is no gap between a
  block and a rail.
- Crosshairs are drawn by a box whose edges are exactly the rails', so the
  vertical arms are on the rails' own pixel columns.
- Lines continue past the rails to the window edges as `box-shadow` copies
  (`--wf-bleed`) of a 0-high bordered box. Shadows are paint only, so they
  never scroll and never shift anything.

Moving between pages of different frame widths (a doc page and a wide
page) the frame slides to its new place: the page rails (drawn by
`.VPContent`, which stays across pages), the nav content, the nav's rails
and bottom rule and the footer each animate their own non-inherited
`--wf-max-anim` / `--wf-gutter-anim` (`src/styles/tokens.css`, "Frame
motion"). The content itself is laid out once, at its new width, and a frame
of the slide restyles only those few boxes. While it runs, `html.wf-sliding`
(set in `src/index.ts`) hides the new page's rule crosshairs. No slide with
`prefers-reduced-motion`.

On every page change the new content fades in (`html.wf-entering`, set from
`router.onAfterPageLoad`; a site that sets that hook itself must call the
theme's). The browser's own scroll restoration is off while on the site
(`history.scrollRestoration = 'manual'`): on Back / Forward it jumped to the
target page's position while the old page was still shown; VitePress restores
the position itself after the swap.

Every rail-to-rail block (`.wf-band`, `.wf-facts`, `.wf-table`, anything
with `.wf-edges`) draws its top and bottom lines like that: its own
`border-block`, continued to the window edges by its `::before`/`::after`.
A block with `.wf-edges` must not clip its overflow (`overflow: auto/hidden`)
or those continuations are cut off; `.wf-table` therefore only scrolls
sideways on the smallest screens, where the rails are the screen edges.

## Colours

The theme has no palette of its own: all its colours come from the default
theme's colour variables (`--vp-c-*`), in light and dark mode, so it works
with whatever palette a site needs and looks like VitePress's default colours
until it gets one. Set the palette there, in your own CSS loaded after the
theme; the wireframe parts and the default theme's parts (sidebar, search,
custom blocks, buttons) follow it together:

```css
:root {
  --vp-c-bg: #ffffff;  --vp-c-bg-alt: #f6f6f7;  --vp-c-bg-soft: #f6f6f7;  --vp-c-bg-elv: #ffffff;
  --vp-c-text-1: #18181b;  --vp-c-text-2: #71717a;  --vp-c-text-3: #a1a1aa;
  --vp-c-divider: #e4e4e7;  --vp-c-border: #d4d4d8;  --vp-c-gutter: #e4e4e7;
  --vp-c-gray-1: #d4d4d8;  --vp-c-gray-2: #e4e4e7;  --vp-c-gray-3: #f4f4f5;  --vp-c-gray-soft: rgba(113, 113, 122, .14);
  /* accent: links and text (1), hover (2), buttons (3) */
  --vp-c-brand-1: #b91c1c;  --vp-c-brand-2: #dc2626;  --vp-c-brand-3: #dc2626;  --vp-c-brand-soft: rgba(220, 38, 38, .1);
  /* states, each as -1, -2, -3, -soft like the brand: --vp-c-red-*, --vp-c-green-*, --vp-c-yellow-*;
     custom blocks also use --vp-c-indigo-* (note) and --vp-c-purple-* (important) */
}
.dark { /* the same variables for dark mode */ }
```

What the wireframe uses each colour for:

| token | from | use |
|---|---|---|
| `--wf-accent`, `--wf-accent-soft` | `--vp-c-brand-1`, `--vp-c-brand-soft` | links, active nav items, numbers, focus |
| `--wf-accent-3`, `--wf-accent-ink` | `--vp-c-brand-3`, `--vp-button-brand-text` | solid accent with text on it (buttons) |
| `--wf-red`, `--wf-green`, `--wf-gold` (`-soft`) | `--vp-c-red-1`, `--vp-c-green-1`, `--vp-c-yellow-1` (`-soft`) | states (toasts, bands) |
| `--wf-ink`, `--wf-ink-2` | `--vp-c-text-1`, `--vp-c-text-2` | text, muted text and labels |
| `--wf-card`, `--wf-paper` | `--vp-c-bg`, `--vp-c-bg-soft` | blocks, raised fills |
| `--wf-night`, `--wf-night-ink` | `--vp-code-block-bg`, `--vp-code-block-color` | code panels (`.wf-code`) |
| `--wf-line`, `--wf-line-2` | mixed from `--wf-ink` and the page colour | rules and hairlines (opaque), faint fills |

A token can still be set directly, to colour a wireframe part differently from
the default theme's (e.g. `--wf-night` for dark code panels on a light page).
Keep `--wf-line` opaque.

## Tokens

Geometry: `--wf-max` (outer width of the rails, rail to rail), `--wf-margin`
(least space outside each rail), `--wf-pad`, `--wf-cell`, `--wf-cross`.
`--wf-gutter` and `--wf-rail` are derived from these.
Fills: `--wf-hatch` (in the line colour).
