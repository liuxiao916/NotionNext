const { spawnSync } = require('node:child_process')
const { loadEnvConfig } = require('@next/env')

// Node reads heap and thread settings before loading Next.js. Keep them in
// the build child and its workers, separate from the publisher and web server.
function blogBuildEnv(env) {
  const build = {
    ...env,
    DATA_SOURCE: 'markdown',
    MARKDOWN_LIVE: 'true',
    BUILD_MODE: 'true'
  }
  if (env.BLOG_LOW_MEMORY === 'true') {
    build.NODE_OPTIONS = [env.NODE_OPTIONS, '--max-old-space-size=1536']
      .filter(Boolean)
      .join(' ')
    build.RAYON_NUM_THREADS = '1'
    build.UV_THREADPOOL_SIZE = '2'
  }
  return build
}

function buildBlog(args = []) {
  const next = require.resolve('next/dist/bin/next')
  const env = blogBuildEnv(process.env)
  if (env.BLOG_LOW_MEMORY === 'true') {
    console.log(
      '[Markdown] 低内存构建已启用，每个 Node 进程的老生代上限为 1536 MiB'
    )
  }
  const result = spawnSync(process.execPath, [next, 'build', ...args], {
    stdio: 'inherit',
    env
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}

if (require.main === module) {
  loadEnvConfig(process.cwd())
  buildBlog(process.argv.slice(2))
}

module.exports = { blogBuildEnv, buildBlog }
