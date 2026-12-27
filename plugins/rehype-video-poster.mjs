import { existsSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { visit } from 'unist-util-visit'

const publicDir = fileURLToPath(new URL('../public/', import.meta.url))

export function findWebpPoster(videoPath) {
  const stem = videoPath.replace(/\.(mp4|mov)$/i, '')
  // The source and its display-sized rendition can share the same still.
  return [`${stem}.poster.webp`, `${stem}-display.poster.webp`].find(path => existsSync(path))
}

export default function rehypeVideoPoster({ overwrite = true, log = true } = {}) {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'video') return
      const src = node.properties?.src
      if (!src || typeof src !== 'string') return
      if (!/\.(mp4|mov)$/i.test(src)) return

      const videoPath = src.startsWith('/') && !src.startsWith('//') ? resolve(publicDir, `.${src}`) : ''
      const webpPoster = videoPath.startsWith(publicDir) && findWebpPoster(videoPath)
      const autoPoster = webpPoster
        ? `/${relative(publicDir, webpPoster).split(sep).join('/')}`
        : src.replace(/\.(mp4|mov)$/i, '.poster.jpg')

      if (overwrite || !node.properties.poster) {
        node.properties.poster = autoPoster
        if (log) console.log(`[rehype-video-poster] ${src} -> ${autoPoster}`)
      }
      const deferVideo = 'dataDeferVideo' in node.properties
      if (deferVideo) {
        node.properties.dataPoster = node.properties.poster
        delete node.properties.poster
        node.properties.preload = 'none'
      } else if (!('preload' in node.properties)) {
        node.properties.preload = 'metadata'
      }
      if ('dataVideoSilent' in node.properties) delete node.properties.controls
      else if (!('controls' in node.properties)) node.properties.controls = true
      if (!('playsinline' in node.properties)) node.properties.playsinline = true
    })
  }
}
