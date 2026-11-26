import type { UserConfig } from 'vitepress'
import type MarkdownIt from 'markdown-it'

/** Puts every doc-layout page into the wireframe frame (see config.js). */
export function wireframeMarkdown(md: MarkdownIt): void

/** Adds the markdown hook and SSR bundling of the theme to a site config. */
export function withWireframe<T extends UserConfig<any>>(config: T): T
