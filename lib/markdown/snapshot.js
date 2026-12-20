const fs = require('node:fs')
const path = require('node:path')

function liveRoot(project = process.cwd()) {
  return path.join(project, '.markdown-cache', 'live')
}

function currentSnapshot(project) {
  const root = liveRoot(project)
  const version = fs.readFileSync(path.join(root, 'current'), 'utf8')
  if (!/^snapshot-[a-zA-Z0-9]+$/.test(version)) {
    throw new Error('Invalid Markdown snapshot')
  }
  return path.join(root, version)
}

module.exports = { liveRoot, currentSnapshot }
