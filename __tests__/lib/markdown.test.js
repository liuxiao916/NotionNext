/** @jest-environment node */
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { prepareMarkdown } = require('@/lib/markdown/prepare')

describe('Obsidian publishing snapshot', () => {
  let project, vault, directory
  const write = (file, text) => {
    const target = path.join(vault, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, text)
  }
  const read = name =>
    JSON.parse(
      fs.readFileSync(
        path.join(project, '.markdown-cache', name + '.json'),
        'utf8'
      )
    )
  const prepare = () =>
    prepareMarkdown({ directory, project, prefix: 'article' })
  const assets = () => fs.readdirSync(path.join(project, 'public/md-assets'))

  beforeEach(() => {
    project = fs.mkdtempSync(path.join(os.tmpdir(), 'notionnext-md-'))
    vault = path.join(project, 'vault')
    directory = path.join(project, 'posts')
    fs.mkdirSync(vault)
    fs.symlinkSync(vault, directory, 'dir')
  })
  afterEach(() => fs.rmSync(project, { recursive: true, force: true }))

  it('marks only generated excerpts and keeps them available for other consumers', () => {
    write('manual.md', '---\nstatus: Published\nsummary: 写于ATEC2026预选赛后\n---\n正文')
    write('blank.md', '---\nstatus: Published\nsummary: "  "\n---\n自动摘录')
    write('missing.md', '---\nstatus: Published\n---\n没有摘要')
    const catalog = prepare()
    const manual = catalog.find(post => post.title === 'manual')
    expect(manual.summary).toBe('写于ATEC2026预选赛后')
    expect(manual.summaryGenerated).toBeFalsy()
    for (const summary of ['自动摘录', '没有摘要']) {
      expect(catalog.find(post => post.summary === summary)?.summaryGenerated).toBe(true)
    }
  })

  it('keeps site pages and their media separate from the linked writing folder', () => {
    const pages = path.join(project, 'content/pages')
    fs.mkdirSync(pages, { recursive: true })
    fs.writeFileSync(path.join(pages, 'photo.jpg'), 'page image')
    fs.writeFileSync(
      path.join(pages, 'about.md'),
      '---\ntype: Page\nstatus: Published\nid: profile\n---\n![[photo.jpg]]'
    )
    write('photo.jpg', 'article image')
    write('article.md', '---\nstatus: Published\nid: post\n---\n[[about]] ![[photo.jpg]]')
    const catalog = prepare()
    expect(catalog.map(p => p.href).sort()).toEqual(['/about', '/article/article'])
    expect(read('body-post').html).toContain('href="/about"')
    expect(assets()).toHaveLength(2)
    expect(Object.keys(read('search'))).toEqual(['post'])
    write('about.md', '---\nstatus: Published\ntype: Page\n---\nAnother page')
    expect(prepare).toThrow(/Duplicate/)
  })

  it('uses status alone for publication, excludes private notes and prunes removed files', () => {
    write('assets/test.png', 'published image')
    write('assets/secret.png', 'private image')
    write(
      'locked.md',
      '---\nstatus: Published\nprotected: true\n---\n![[secret.png]]'
    )
    write('inbox.md', 'no front matter')
    write('unlisted.md', '---\nstatus: Invisible\n---\nUnlisted note')
    write('.obsidian/test.md', '---\nstatus: Published\n---\nhidden')
    const note = status =>
      '---\nid: abc123\nstatus: ' +
      status +
      '\ndraft: true\nslug: OldPath\n---\nvisible body\n\n![[test.png]]'
    write('drafts/草稿.md', note('Draft'))
    expect(prepare()).toHaveLength(1)
    expect(assets()).toHaveLength(0)
    write('drafts/草稿.md', note('Published'))
    const posts = prepare()
    expect(posts).toHaveLength(2)
    expect(posts.find(p => p.id === 'abc123').slug).toBe('article/OldPath')
    expect(read('search')).toEqual({ abc123: 'visible body' })
    expect(assets()).toHaveLength(1)
    write('drafts/草稿.md', note('Draft'))
    prepare()
    expect(read('search')).toEqual({})
    expect(assets()).toHaveLength(0)
    expect(() => read('body-abc123')).toThrow()
  })

  it('renders local media, wiki links, math, callouts, tables, footnotes and unique headings', () => {
    write('assets/示例 图.png', 'image')
    write('notes/B.md', '---\nstatus: Published\nslug: b\n---\n## 结论')
    write(
      'notes/A.md',
      [
        '---',
        'status: Published',
        'id: one',
        'tags: [科研, 论文]',
        'date: 2026-11-01',
        'color: "#aAbBcC"',
        'cover: "[[示例 图.png]]"',
        '---',
        '## 案例',
        '',
        '## 案例',
        '',
        '[[B#结论|跳转]] ![[示例 图.png|300]]',
        '',
        '![图](../assets/示例%20图.png)',
        '',
        '> [!NOTE] 标题',
        '> 正文',
        '',
        '|A|B|',
        '|---|---|',
        '|1|2|',
        '',
        '公式 $x^2$ [^1]',
        '',
        '[^1]: 脚注',
        '',
        '~~~python',
        'print("![[missing.png]]")',
        '~~~',
        '',
        '<script>alert(1)</script>',
        '',
        '<mark>可见</mark> <mark onclick="bad()">危险</mark>'
      ].join('\r\n')
    )
    const post = prepare().find(p => p.id === 'one')
    expect(post).toMatchObject({
      color: '#aAbBcC',
      tags: ['科研', '论文'],
      publishDay: '2026-11-01'
    })
    expect(assets()).toHaveLength(1)
    const { html, toc } = read('body-one')
    expect(toc[0].id).not.toBe(toc[1].id)
    expect(html).toContain('href="/article/b#h_结论"')
    expect(html.split(post.pageCover)).toHaveLength(3)
    for (const marker of [
      'width="300"',
      'markdown-callout',
      '<table>',
      'katex',
      'footnote',
      'language-python',
      '<mark>可见</mark>'
    ])
      expect(html).toContain(marker)
    expect(html).not.toMatch(/<script|<mark onclick/)
  })

  it('rejects duplicate routes and never publishes through descendant symlinks or path traversal', () => {
    const outside = path.join(project, 'secret.png')
    fs.writeFileSync(outside, 'private')
    fs.symlinkSync(outside, path.join(vault, 'alias.png'))
    const note = '---\nstatus: Published\nslug: same\n---\n'
    for (const ref of ['../secret.png', 'alias.png']) {
      write('A.md', note + '![oops](' + ref + ')')
      expect(prepare).toThrow(/attachment/)
    }
    write('A.md', note + 'Hello')
    write('B.md', note + 'World')
    expect(prepare).toThrow(/Duplicate/)
  })
})
