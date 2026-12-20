// The configured root may be a symlink, descendants may not.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const yaml = require('js-yaml')
const { renderMarkdown, anchor } = require('./render')

const hash = input =>
  createHash('sha256').update(input).digest('hex').slice(0, 32)
const attachment = /\.(?:png|jpe?g|webp|gif|avif|pdf)$/i
const http = /^https?:\/\//i
const string = value => (typeof value === 'string' ? value.trim() : '')

function walk(root, live = false, dir = '') {
  const files = []
  for (const entry of fs.readdirSync(path.join(root, dir), {
    withFileTypes: true
  })) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue
    if (
      live &&
      (/\.sync-conflict-/i.test(entry.name) ||
        (!dir && entry.isDirectory() && entry.name.startsWith('99-')))
    )
      continue
    const file = path.posix.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(root, live, file))
    else if (entry.isFile() && (/\.md$/i.test(file) || attachment.test(file)))
      files.push(file)
  }
  return files
}

function readNote(root, file, prefix, strict) {
  const full = path.join(root, file)
  const source = fs
    .readFileSync(full, 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
  const front = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source)
  if (!front) {
    if (strict && /^---[ \t]*\n/.test(source))
      throw new Error('Unclosed front matter: ' + file)
    return
  }
  const meta = yaml.load(front[1], { schema: yaml.JSON_SCHEMA, filename: file })
  if (
    strict &&
    (meta?.published !== true || (meta.type && meta.type !== 'Post'))
  )
    return
  // Old exports and independent pages can still use status. An explicit
  // checkbox always takes precedence, including when unchecked or malformed.
  let status = meta?.status
  if (meta && Object.hasOwn(meta, 'published')) {
    if (meta.published !== true) return
    status = 'Published'
  }
  if (!['Published', 'Invisible'].includes(status)) return
  if (
    meta.password ||
    meta.protected ||
    (meta.type && !['Post', 'Page'].includes(meta.type))
  )
    return

  const name = path.basename(file, path.extname(file))
  const type = meta.type || 'Post'
  const slug = [type === 'Post' && prefix, string(meta.slug) || name]
    .filter(Boolean)
    .join('/')
  if (
    slug
      .split('/')
      .some(part => !part || /^\.+$/.test(part) || /[?#%\\<>&"]/.test(part))
  ) {
    throw new Error('Invalid slug: ' + file)
  }
  const id = string(meta.id) || hash(slug)
  if (!/^[\w-]+$/.test(id)) throw new Error('Invalid ID: ' + file)
  const date = new Date(meta.date || fs.statSync(full).mtime)
  const updated = new Date(meta.updated || fs.statSync(full).mtime)
  if (!Number.isFinite(+date) || !Number.isFinite(+updated))
    throw new Error('Invalid date: ' + file)
  const tags = [
    ...new Set(
      (Array.isArray(meta.tags) ? meta.tags : string(meta.tags).split(','))
        .map(string)
        .filter(Boolean)
    )
  ]
  // Numbered writing folders own the category, including for nested notes.
  // The management folder and independent pages aren't article categories.
  const folder = /^(?!99-)\d{2}-([^/]+)\//.exec(file)
  const category = type === 'Post' && folder ? folder[1] : string(meta.category)
  for (const label of [category, ...tags]) {
    if (/[/?#]/.test(label))
      throw new Error('Invalid tag or category in ' + file + ': ' + label)
  }
  const post = {
    id,
    slug,
    href: '/' + slug,
    type,
    status,
    target: '_self',
    title: string(meta.title) || name,
    summary: string(meta.summary),
    category,
    tags,
    tagItems: tags.map(name => ({ name, color: 'gray' })),
    color: /^#[a-f0-9]{6}$/i.test(meta.color) ? meta.color : '',
    pageIcon: string(meta.pageIcon),
    publishDate: +date,
    publishDay: date.toISOString().slice(0, 10),
    lastEditedDate: updated.toISOString(),
    lastEditedDay: updated.toISOString().slice(0, 10)
  }
  return {
    file,
    name,
    post,
    cover: string(meta.cover),
    body: source.slice(front[0].length)
  }
}

function addAlias(index, key, value) {
  // Never guess between two documents or attachments with the same name.
  if (index.has(key) && index.get(key) !== value) index.set(key, null)
  else index.set(key, value)
}

function readFolder(root, prefix, { live, strict = false }) {
  const files = walk(root, live)
  const media = new Set(files.filter(f => attachment.test(f)))
  const basenames = new Map()
  for (const file of media) addAlias(basenames, path.basename(file), file)
  return files
    .filter(f => /\.md$/i.test(f))
    .map(f => readNote(root, f, prefix, strict))
    .filter(Boolean)
    .map(note => ({ ...note, root, media, basenames }))
}

function prepareMarkdown({
  directory,
  prefix,
  project = process.cwd(),
  output = project,
  live = false
}) {
  if (!fs.existsSync(directory))
    throw new Error('MARKDOWN_DIR not found: ' + directory)
  const root = fs.realpathSync(directory)
  const notes = readFolder(root, prefix, { live, strict: live })
  // Project pages travel with the site, even when the writing folder is a symlink.
  const pages = path.join(project, 'content', 'pages')
  if (fs.existsSync(pages)) {
    const pageRoot = fs.realpathSync(pages)
    if (pageRoot !== root && !pageRoot.startsWith(root + path.sep)) {
      notes.push(...readFolder(pageRoot, prefix, { live }))
    }
  }
  const aliases = new Map()
  const ids = new Set()
  const slugs = new Set()
  for (const { file, name, post } of notes) {
    if (ids.has(post.id) || slugs.has(post.slug))
      throw new Error('Duplicate article ID or slug: ' + file)
    ids.add(post.id)
    slugs.add(post.slug)
    for (const key of [file, file.slice(0, -3), name, post.title, post.slug])
      addAlias(aliases, key, post)
  }

  const bodies = new Map()
  const copies = new Map()
  for (const { file, post, cover, body, root, media, basenames } of notes) {
    function resolve(ref, wiki) {
      if (http.test(ref)) return ref
      const [target, heading] = (wiki ? ref : decodeURIComponent(ref)).split(
        '#'
      )
      const local = path.posix.join(path.posix.dirname(file), target)
      if (attachment.test(target)) {
        // A path can be read only if discovered by walk(), never directly from a URL.
        const src =
          [local, target].find(f => media.has(f)) ||
          (wiki && !target.includes('/') && basenames.get(target))
        if (!src)
          throw new Error(
            'Missing or ambiguous attachment in ' + file + ': ' + target
          )
        const source = path.join(root, src)
        if (!copies.has(source)) {
          const bytes = fs.readFileSync(source)
          copies.set(source, hash(bytes) + path.extname(src).toLowerCase())
        }
        return '/md-assets/' + copies.get(source)
      }
      const note = target
        ? aliases.get(local) ||
          aliases.get(target) ||
          aliases.get(target.replace(/\.md$/i, ''))
        : post
      if (!note || (note.status !== 'Published' && post !== note)) return null
      return note.href + (heading ? '#' + anchor(heading) : '')
    }
    const rendered = renderMarkdown(body, resolve)
    bodies.set(post.id, rendered)
    const coverRef = cover.replace(/^!?\[\[([^|\]]+)(?:\|.*?)?\]\]$/, '$1')
    post.pageCover = coverRef ? resolve(coverRef, true) : ''
    if (coverRef && !post.pageCover) throw new Error('Invalid cover in ' + file)
    post.pageCoverThumbnail = post.pageCover
    if (!post.summary) {
      post.summary = rendered.text.replace(/\s+/g, ' ').slice(0, 140)
      post.summaryGenerated = true
    }
  }

  // Write only after the entire vault has validated. Prune obsolete generated files.
  const cache = path.join(output, '.markdown-cache')
  const assets = path.join(output, 'public', 'md-assets')
  fs.mkdirSync(cache, { recursive: true })
  fs.mkdirSync(assets, { recursive: true })
  const keep = new Set(copies.values())
  for (const [src, dest] of copies) {
    const target = path.join(assets, dest)
    if (!fs.existsSync(target)) fs.copyFileSync(src, target)
  }
  pruneMarkdownAssets(output, keep)
  const write = (name, value) =>
    fs.writeFileSync(path.join(cache, name + '.json'), JSON.stringify(value))
  const catalog = notes
    .map(n => n.post)
    .sort((a, b) => b.publishDate - a.publishDate)
  const search = Object.create(null)
  for (const post of catalog) {
    const { html, text, toc } = bodies.get(post.id)
    write('body-' + post.id, { html, toc, text })
    if (post.status === 'Published' && post.type === 'Post')
      search[post.id] = text
  }
  for (const name of fs.readdirSync(cache)) {
    const match = /^body-([\w-]+)\.json$/.exec(name)
    if (match && !ids.has(match[1])) fs.unlinkSync(path.join(cache, name))
  }
  write('assets', [...keep])
  write('search', search)
  write('catalog', catalog)
  return catalog
}

// Only remove files previously generated by this compiler, never arbitrary public files.
function pruneMarkdownAssets(project, keep = new Set()) {
  const manifest = path.join(project, '.markdown-cache', 'assets.json')
  if (!fs.existsSync(manifest)) return
  for (const name of JSON.parse(fs.readFileSync(manifest, 'utf8'))) {
    if (!/^[a-f0-9]{32}\.\w+$/.test(name) || keep.has(name)) continue
    const file = path.join(project, 'public', 'md-assets', name)
    if (fs.existsSync(file)) fs.unlinkSync(file)
  }
}

module.exports = { prepareMarkdown, pruneMarkdownAssets, walk }
