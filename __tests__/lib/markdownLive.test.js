/** @jest-environment node */
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { createPublisher, retireSnapshots } = require('@/lib/markdown/publisher')
const { currentSnapshot, liveRoot } = require('@/lib/markdown/snapshot')
const {
  readMarkdownCatalog,
  readMarkdownBody,
  serveMarkdown
} = require('@/lib/markdown/store')

let project, directory, refresh
const note = (value, text = 'test') =>
  `---\nslug: test\npublished: ${value}\n---\n${text}`
function write(name, content) {
  const file = path.join(directory, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

beforeEach(() => {
  project = fs.mkdtempSync(path.join(os.tmpdir(), 'journal-live-'))
  directory = path.join(project, 'posts')
  fs.mkdirSync(directory)
  refresh = createPublisher({ directory, project, prefix: 'article' })
})
afterEach(() => {
  jest.restoreAllMocks()
  fs.rmSync(project, { recursive: true, force: true })
})

it('publishes only checked articles and retains project pages', () => {
  write('03-笔记/文章.md', note(true))
  write('99-写作管理/看板.md', note(true))
  write('conflict.sync-conflict-20261220.md', note(true))
  write('old.md', '---\nstatus: Published\n---\nold')
  write('draft.md', note(false))
  write('string.md', note('"true"'))
  write('page.md', '---\ntype: Page\npublished: true\n---\nprivate')
  const pages = path.join(project, 'content', 'pages')
  fs.mkdirSync(pages, { recursive: true })
  fs.writeFileSync(
    path.join(pages, 'links.md'),
    '---\ntype: Page\nstatus: Published\n---\nlinks'
  )
  const catalog = refresh({ initial: true })
  expect(catalog.map(p => p.href).sort()).toEqual(['/article/test', '/links'])
  expect(refresh()).toBeUndefined()
})

it('debounces writes, keeps the last valid snapshot on errors and retries', () => {
  write('one.md', note(true))
  refresh({ initial: true })
  const first = currentSnapshot(project)
  write('two.md', note(true))
  expect(refresh()).toBeUndefined()
  expect(() => refresh()).toThrow('Duplicate')
  expect(currentSnapshot(project)).toBe(first)
  write('two.md', '---\npublished: false\n')
  refresh()
  expect(() => refresh()).toThrow('Unclosed')
  expect(fs.readdirSync(liveRoot(project))).toHaveLength(2)
  write('two.md', note(false))
  write('one.md', note(false))
  refresh()
  expect(refresh()).toEqual([])
  expect(currentSnapshot(project)).not.toBe(first)
  retireSnapshots(project)
  expect(fs.existsSync(first)).toBe(true)
  jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 125000)
  retireSnapshots(project)
  expect(fs.existsSync(first)).toBe(false)
  expect(fs.existsSync(currentSnapshot(project))).toBe(true)
})

it('keeps catalog and body consistent across a switch during a request', async () => {
  jest.replaceProperty(process, 'env', {
    ...process.env,
    MARKDOWN_LIVE: 'true'
  })
  jest.spyOn(process, 'cwd').mockReturnValue(project)
  write('one.md', note(true, 'original'))
  refresh({ initial: true })
  const loadProps = async () => {
    const [post] = readMarkdownCatalog()
    write('one.md', note(false))
    refresh()
    refresh()
    await Promise.resolve()
    return { props: readMarkdownBody(post.id), revalidate: 600 }
  }
  const result = await serveMarkdown({ loadProps }, {})
  expect(result.props.text).toContain('original')
  expect(result).not.toHaveProperty('revalidate')
  expect(readMarkdownCatalog()).toEqual([])
  expect(
    await serveMarkdown(
      { loadProps: () => ({ notFound: true, props: {} }) },
      {}
    )
  ).toEqual({ notFound: true })
})
