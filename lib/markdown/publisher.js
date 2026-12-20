const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { walk, prepareMarkdown } = require('./prepare')
const { liveRoot } = require('./snapshot')

// A rename, category move or attachment change matters as much as a text edit.
// Include mtimes because the renderer uses them as fallback publication dates.
function fingerprint(directory, project) {
  const digest = createHash('sha256')
  const pages = path.join(project, 'content', 'pages')
  for (const root of [directory, ...(fs.existsSync(pages) ? [pages] : [])]) {
    digest.update(fs.realpathSync(root))
    for (const file of walk(root, true).sort()) {
      const full = path.join(root, file)
      const { size, mtimeMs, ctimeMs } = fs.statSync(full)
      digest.update(JSON.stringify([file, size, mtimeMs, ctimeMs]))
      if (/\.md$/i.test(file)) digest.update(fs.readFileSync(full))
    }
  }
  return digest.digest('hex')
}

function createPublisher({ directory, prefix, project = process.cwd() }) {
  const root = liveRoot(project)
  fs.mkdirSync(root, { recursive: true })
  let previous, published

  // Synchronous in the dedicated launcher, never on the web request thread.
  // The initial run must succeed before starting the HTTP server.
  return function refresh({ initial = false } = {}) {
    const before = fingerprint(directory, project)
    const stable = before === previous
    previous = before
    if (published === before || (!initial && !stable)) return

    const output = fs.mkdtempSync(path.join(root, 'snapshot-'))
    const version = path.basename(output)
    const pointer = path.join(root, version + '.tmp')
    try {
      const catalog = prepareMarkdown({
        directory,
        prefix,
        project,
        output,
        live: true
      })
      if (before !== fingerprint(directory, project)) {
        throw new Error('Markdown files changed during rendering. Retrying.')
      }
      // No file in a published snapshot is modified in place.
      fs.writeFileSync(pointer, version, { flag: 'wx' })
      fs.renameSync(pointer, path.join(root, 'current'))
      published = before
      return catalog
    } finally {
      if (published !== before) {
        fs.rmSync(pointer, { force: true })
        fs.rmSync(output, { recursive: true, force: true })
      }
    }
  }
}

// Keep superseded versions briefly for in-flight readers. The active version
// might be days old when it is replaced, so time from retirement, not creation.
function retireSnapshots(project = process.cwd()) {
  const root = liveRoot(project)
  const active = fs.readFileSync(path.join(root, 'current'), 'utf8')
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (
      !entry.isDirectory() ||
      !/^snapshot-[a-zA-Z0-9]+$/.test(entry.name) ||
      entry.name === active
    )
      continue
    const dir = path.join(root, entry.name)
    const marker = path.join(dir, '.retired')
    if (!fs.existsSync(marker)) fs.writeFileSync(marker, '')
    else if (Date.now() - fs.statSync(marker).mtimeMs > 120000) {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
}

module.exports = { createPublisher, retireSnapshots }
