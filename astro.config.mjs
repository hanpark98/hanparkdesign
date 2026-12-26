import { mkdir, writeFile } from 'node:fs/promises'
import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import rehypeRaw from 'rehype-raw'
import rehypeVideoPoster from './plugins/rehype-video-poster.mjs'

export default defineConfig({
  site: 'https://hanparkdesign.com',

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    sitemap(),
    {
      name: 'campaign-project-slugs',
      hooks: {
        // Use the actual pages emitted by Astro, including newly published projects.
        'astro:build:done': async ({ pages }) => {
          const slugs = pages
            .map(({ pathname }) => /^\/?posts\/([^/]+)\/?$/.exec(pathname)?.[1])
            .filter(Boolean)
            .sort()
          const dir = new URL('./.astro/', import.meta.url)
          await mkdir(dir, { recursive: true })
          await writeFile(new URL('project-slugs.cjs', dir), `module.exports = ${JSON.stringify(slugs)};\n`)
        },
      },
    },
  ],

  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeRaw,
        [rehypeVideoPoster, { overwrite: true, log: true }],
      ],
    }),
  },
})
