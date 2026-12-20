// Server-only access to the build snapshot. Never resolve a request path in the vault.
import fs from 'fs'
import path from 'path'

function read(name) {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), '.markdown-cache', name + '.json'),
      'utf8'
    )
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
