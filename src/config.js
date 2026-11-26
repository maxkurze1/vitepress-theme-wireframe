// Site-config side of the theme. Plain JS (no build step): VitePress loads
// the config with Node, which doesn't strip types inside node_modules.

const PKG = 'vitepress-theme-wireframe'

/**
 * Markdown hook: every page in the default doc layout is put into the
 * wireframe frame, so the whole site shares one look without each page
 * opting in. It is rendered in the 'page' layout, wrapped in .wf-page.wf-doc
 * (rails, nav alignment) and laid out with a margin column (doc.css). An
 * optional `kicker` in the frontmatter is shown above the title. Pages that pick a layout of their own (home, page, ...)
 * are left alone.
 *
 * @param {import('markdown-it')} md
 */
export function wireframeMarkdown(md) {
  const isFramed = (env) => !env?.frontmatter?.layout || env.frontmatter.layout === 'doc'

  const render = md.render.bind(md)
  md.render = (src, env = {}) => {
    const html = render(src, env)
    if (!isFramed(env)) return html
    env.frontmatter.layout = 'page'
    const kicker = env.frontmatter.kicker
      ? `<div class="wf-kicker">${md.utils.escapeHtml(String(env.frontmatter.kicker))}</div>\n`
      : ''
    return `<div class="wf-page wf-doc vp-doc">\n${kicker}${html}</div>\n`
  }
}

/** The theme's peer dependencies: always the site's own copies. */
const PEERS = ['vue', 'vitepress', 'gsap']

/**
 * Adds what the theme needs to a site config: the markdown hook (run before
 * your own markdown.config), SSR bundling of the theme package (it ships
 * .ts / .vue sources) and resolving its peers (vue, vitepress, gsap) from
 * the site, also when the theme is linked from a folder outside it.
 *
 * @template T
 * @param {T & import('vitepress').UserConfig<any>} config
 * @returns {T}
 */
export function withWireframe(config) {
  const userMarkdown = config.markdown?.config
  const noExternal = config.vite?.ssr?.noExternal
  const dedupe = config.vite?.resolve?.dedupe ?? []
  return {
    ...config,
    markdown: {
      ...config.markdown,
      config(md) {
        wireframeMarkdown(md)
        return userMarkdown?.(md)
      },
    },
    vite: {
      ...config.vite,
      resolve: {
        ...config.vite?.resolve,
        dedupe: [...new Set([...dedupe, ...PEERS])],
      },
      ssr: {
        ...config.vite?.ssr,
        noExternal: noExternal === true
          ? true
          : [...(noExternal == null ? [] : [noExternal].flat()), PKG],
      },
    },
  }
}
