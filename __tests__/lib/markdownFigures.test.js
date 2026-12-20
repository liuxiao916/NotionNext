/** @jest-environment node */
const { renderMarkdown } = require('@/lib/markdown/render')

const render = source => renderMarkdown(source, ref => '/md-assets/' + ref).html

describe('Markdown image layouts', () => {
  it.each([
    ['![[a.png|420]]', 'a.png'],
    ['![[a.png|420x80]]', 'a.png'],
    ['![[a.png|示意图|420]]', '示意图'],
    ['![|420](a.png)', ''],
    ['![示意图|420](a.png)', '示意图']
  ])(
    'keeps the proportions and separates alt text from size in %s',
    (source, alt) => {
      const html = render(source)
      expect(html).toContain('src="/md-assets/a.png"')
      expect(html).toContain('width="420"')
      expect(html).toContain('alt="' + alt + '"')
      expect(html).not.toMatch(/height=|data-caption="(?:420|a.png)/)
    }
  )

  it.each(['502', '|502', '502x354'])(
    'reads an external image width from %s without creating a caption',
    size => {
      const source = '![' + size + '](https://img.example/123.png)'
      const { html, text } = renderMarkdown(source, () => null)
      expect(html).toContain('width="502"')
      expect(html).toContain('alt=""')
      expect(html).not.toMatch(/data-caption|height=/)
      expect(text).toBe('')
    }
  )

  it('preserves a hosted URL, title and descriptive alt after resizing', () => {
    const html = render('![实验|380](https://img.example/a.png?x=2&v=1 "图 1")')
    expect(html).toContain('https://img.example/a.png?x=2&amp;v=1')
    expect(html).toContain('alt="实验"')
    expect(html).toContain('width="380"')
    expect(html).toContain('data-caption="图 1"')
  })

  it('leaves ordinary numeric descriptions, invalid sizes and code alone', () => {
    const html = render(
      '![2026](a.png) ![A|0](a.png) ![[a.png|99999]] `![[a.png|420]]`'
    )
    expect(html).toContain('alt="2026"')
    expect(html).toContain('<code>![[a.png|420]]</code>')
    expect(html).not.toContain('width=')
  })

  it('groups multiple paragraphs into a single two-by-two figure', () => {
    const html = render(
      [
        '> [!gallery-2] 控制器对比',
        '> ![[a.png|A]]',
        '> ![B](b.png "基准")',
        '>',
        '> ![[c.png|320]]',
        '> ![](https://img.example/d.png)',
        '',
        '正文'
      ].join('\n')
    )
    expect(html).toContain('data-layout="gallery-2"')
    expect(html.match(/<figure>/g)).toHaveLength(4)
    expect(html.match(/<figcaption>/g)).toHaveLength(3)
    expect(html).toContain('<figcaption>基准</figcaption>')
    expect(html).toContain('<figcaption>控制器对比</figcaption>')
    expect(html).toContain('<p>正文</p>')
  })

  it('escapes captions and supports untitled galleries and wide figures', () => {
    const html = render(
      [
        '> [!GALLERY-3]',
        '> ![[a.png|<script>]]',
        '> ![[b.png]]',
        '> ![[c.png]]',
        '',
        '> [!wide] <img onerror=bad()>',
        '> ![[a.png]]',
        '',
        '> [!wide]',
        '> ![[a.png|架构]]'
      ].join('\n')
    )
    expect(html).toContain('data-layout="gallery-3"')
    expect(html.match(/data-layout="wide"/g)).toHaveLength(2)
    expect(html).toContain('<figcaption>架构</figcaption>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).toContain('&lt;img onerror=bad()&gt;')
    expect(html).not.toMatch(/<script>|<img onerror|<figcaption>GALLERY/)
  })

  it.each([
    ['gallery-2', '![[a.png]]'],
    ['gallery-3', '![[a.png]]\n> 正文\n> ![[b.png]]'],
    ['wide', '![[a.png]]\n> ![[b.png]]'],
    ['note', '![[a.png]]']
  ])('preserves unsupported or mixed %s callouts', (layout, body) => {
    const html = render('> [!' + layout + '] 说明\n> ' + body)
    expect(html).toContain('<blockquote')
    expect(html).toContain('说明')
    expect(html).toContain('<img ')
    if (body.includes('正文')) expect(html).toContain('正文')
    expect(html).not.toContain('data-layout=')
  })
})
