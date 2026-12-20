/** @jest-environment node */
const { PHASE_PRODUCTION_BUILD } = require('next/constants')
const { blogBuildEnv } = require('../../scripts/build-blog')

function loadBuildConfig(env) {
  // Load the worker config without running the prebuild filesystem hooks.
  jest.replaceProperty(process, 'env', {
    ...env,
    NODE_ENV: 'production',
    NEXT_PRIVATE_BUILD_WORKER: '1'
  })
  let config
  jest.isolateModules(() => {
    config = require('../../next.config')(PHASE_PRODUCTION_BUILD)
  })
  const webpack = config.webpack(
    {
      module: { rules: [] },
      resolve: { alias: {} },
      cache: true,
      parallelism: 4
    },
    { isServer: true, dev: false }
  )
  return { config, webpack }
}

afterEach(() => jest.restoreAllMocks())

it('limits only the build child and preserves other Node options', () => {
  const runtime = Object.freeze({
    BLOG_LOW_MEMORY: 'true',
    NODE_OPTIONS: '--enable-source-maps',
    NEXT_BUILD_STANDALONE: 'true'
  })
  const env = blogBuildEnv(runtime)
  expect(env).toMatchObject({
    NODE_OPTIONS: '--enable-source-maps --max-old-space-size=1536',
    RAYON_NUM_THREADS: '1',
    UV_THREADPOOL_SIZE: '2'
  })
  const { config, webpack } = loadBuildConfig(env)
  expect(config.distDir).toBe('.next-markdown')
  expect(config.output).toBe('standalone')
  expect(config.experimental).toMatchObject({
    cpus: 1,
    webpackBuildWorker: true,
    webpackMemoryOptimizations: true
  })
  expect(webpack).toMatchObject({ cache: false, parallelism: 1 })
})

it.each([
  ['normal blog build', blogBuildEnv({})],
  ['explicit opt-out', blogBuildEnv({ BLOG_LOW_MEMORY: 'false' })],
  [
    'Notion',
    { DATA_SOURCE: 'notion', BUILD_MODE: 'true', BLOG_LOW_MEMORY: 'true' }
  ],
  ['static export', blogBuildEnv({ EXPORT: 'true', BLOG_LOW_MEMORY: 'true' })],
  [
    'running server',
    { DATA_SOURCE: 'markdown', MARKDOWN_LIVE: 'true', BLOG_LOW_MEMORY: 'true' }
  ]
])('leaves Webpack defaults in place for %s', (_, env) => {
  const { config, webpack } = loadBuildConfig(env)
  expect(config.experimental.webpackMemoryOptimizations).toBeUndefined()
  expect(config.experimental.webpackBuildWorker).toBeUndefined()
  expect(config.experimental.cpus).toBeUndefined()
  expect(webpack).toMatchObject({ cache: true, parallelism: 4 })
})
