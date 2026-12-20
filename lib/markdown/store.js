// Server-only. Pin a request to one version across async work, including RSS.
import fs from 'fs'
import path from 'path'
import { AsyncLocalStorage } from 'async_hooks'
import { currentSnapshot } from './snapshot'

const snapshots = new AsyncLocalStorage()

export function withSnapshot(callback) {
  if (process.env.MARKDOWN_LIVE !== 'true') return callback()
  const version = currentSnapshot()
  return snapshots.run(version, () => callback(version))
}

export function serveMarkdown({ loadProps }, context) {
  return withSnapshot(async () => {
    const result = await loadProps(context)
    if (result.notFound) return { notFound: true }
    if (result.redirect) return { redirect: result.redirect }
    return { props: result.props }
  })
}

function read(name) {
  const root =
    process.env.MARKDOWN_LIVE === 'true'
      ? snapshots.getStore() || currentSnapshot()
      : process.cwd()
  return JSON.parse(
    fs.readFileSync(path.join(root, '.markdown-cache', name + '.json'), 'utf8')
  )
}

export function readMarkdownCatalog() {
  return read('catalog')
}

export function readMarkdownBody(id) {
  if (!/^[\w-]+$/.test(id)) throw new Error('Invalid Markdown ID')
  return read('body-' + id)
}

export function searchMarkdown(posts, keyword) {
  const texts = read('search')
  const term = keyword.trim().toLowerCase()
  return posts.filter(post => {
    const content = texts[post.id] || ''
    const index = content.toLowerCase().indexOf(term)
    post.results =
      index < 0
        ? []
        : [content.slice(Math.max(0, index - 60), index + term.length + 60)]
    return (
      index >= 0 ||
      [post.title, post.category, post.summary, ...post.tags].some(value =>
        value.toLowerCase().includes(term)
      )
    )
  })
}
