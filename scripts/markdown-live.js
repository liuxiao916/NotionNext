// One local publisher process, one Next.js process. No public refresh API.
const fs = require('node:fs')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')
const { loadEnvConfig } = require('@next/env')
const {
  createPublisher,
  retireSnapshots
} = require('../lib/markdown/publisher')
const { liveRoot } = require('../lib/markdown/snapshot')

process.env.DATA_SOURCE = 'markdown'
process.env.MARKDOWN_LIVE = 'true'
loadEnvConfig(process.cwd())
const BLOG = require('../blog.config')
const next = require.resolve('next/dist/bin/next')
const port = process.env.PORT || '3001'
const interval = Number(process.env.MARKDOWN_POLL_MS || 5000)
if (!Number.isSafeInteger(interval) || interval < 250) {
  throw new Error('MARKDOWN_POLL_MS must be an integer >= 250')
}
const refresh = createPublisher({
  directory: process.env.MARKDOWN_DIR || 'content/posts',
  prefix: BLOG.POST_URL_PREFIX
})

// Prevent two different vaults from writing to the same active pointer.
const lock = path.join(liveRoot(), 'publisher.pid')
if (fs.existsSync(lock)) {
  const pid = Number(fs.readFileSync(lock, 'utf8'))
  try {
    process.kill(pid, 0)
    throw new Error('Markdown publisher already running (PID ' + pid + ')')
  } catch (error) {
    if (error.code !== 'ESRCH') throw error
    fs.unlinkSync(lock)
  }
}
fs.writeFileSync(lock, String(process.pid), { flag: 'wx' })
process.on('exit', () => fs.rmSync(lock, { force: true }))

if (!fs.existsSync('.next-markdown/BUILD_ID')) {
  const build = spawnSync(process.execPath, [next, 'build'], {
    stdio: 'inherit',
    env: { ...process.env, BUILD_MODE: 'true' }
  })
  if (build.status !== 0) process.exit(build.status || 1)
}

function logVersion(catalog) {
  const count = catalog.filter(p => p.type === 'Post').length
  console.log(
    '[Markdown]',
    new Date().toLocaleTimeString(),
    count,
    '篇文章已加载'
  )
}

logVersion(refresh({ initial: true }))
retireSnapshots()
const server = spawn(
  process.execPath,
  [next, 'start', '-H', '127.0.0.1', '-p', port],
  {
    stdio: 'inherit'
  }
)
let lastError
const timer = setInterval(() => {
  try {
    const catalog = refresh()
    if (catalog) logVersion(catalog)
    retireSnapshots()
    lastError = null
  } catch (error) {
    if (lastError !== error.message) {
      console.error('[Markdown] 更新失败，将自动重试。', error.message)
      lastError = error.message
    }
  }
}, interval)
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.kill(signal))
}
server.on('exit', code => {
  clearInterval(timer)
  process.exitCode = code || 0
})
