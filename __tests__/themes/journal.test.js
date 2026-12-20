import { fireEvent, render, screen, within } from '@testing-library/react'
import site from '@/content/site.json'
import { siteConfig } from '@/lib/config'
import { withoutLegacySupport } from '@/themes/journal/Support'
import { useRouter } from 'next/router'
import {
  LayoutBase,
  LayoutIndex,
  LayoutPostList,
  LayoutSlug,
  THEME_CONFIG
} from '@/themes/journal'

jest.mock('next/router', () => ({ useRouter: jest.fn() }))
jest.mock('@/content/site.json', () => ({
  ...jest.requireActual('@/content/site.json'),
  support: {
    message: '感谢支持',
    alipay: 'https://img.example.com/alipay.png',
    wechat: 'https://img.example.com/wechat.png'
  }
}))
beforeEach(() => useRouter.mockReturnValue({ query: {} }))

jest.mock('@/lib/config', () => ({
  siteConfig: jest.fn((key, fallback) => fallback)
}))
jest.mock('@/components/SmartLink', () => ({
  __esModule: true,
  default: ({ children, ...props }) => <a {...props}>{children}</a>
}))
jest.mock('@/lib/global', () => ({ useGlobal: () => ({ isDarkMode: false }) }))
jest.mock('@/components/NotionPage', () => () => null)
jest.mock('@/components/ArticleLock', () => () => null)
jest.mock('@/components/Comment', () => () => null)
jest.mock(
  '@/components/LazyImage',
  () =>
    function Picture({ src, alt }) {
      return (
        <span role='img' aria-label={alt}>
          {src}
        </span>
      )
    }
)

const note = {
  id: 'note',
  href: '/article/note',
  title: '【随笔006】读博随笔',
  summary: '一段随笔摘要',
  publishDay: '2026-10-25'
}
const paper = {
  ...note,
  id: 'paper',
  title: '【读论文009】RoboDuet',
  href: '/article/roboduet'
}

const profile = {
  siteInfo: { icon: '/avatar.jpg', pageCover: '/site/cover.jpg' },
  customMenu: [{ title: '关于', href: '/about' }]
}

it('keeps the main navigation independent of article categories', () => {
  useRouter.mockReturnValue({ pathname: '/archive', query: {} })
  render(
    <LayoutBase
      {...profile}
      categoryOptions={[{ name: '论文笔记' }, { name: '随便写写' }]}
    />
  )
  const nav = screen.getByRole('navigation', { name: '主导航' })
  const links = within(nav).getAllByRole('link')
  expect(links.map(link => link.textContent)).toEqual([
    '首页',
    '分类',
    '归档',
    '关于'
  ])
  expect(screen.getByRole('link', { name: '分类' })).toHaveAttribute(
    'href',
    '/category'
  )
  expect(links[2]).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: '搜索' })).toHaveAttribute(
    'href',
    '/search'
  )
  expect(screen.getByRole('button', { name: '切换到深色' })).toBeVisible()
})

it.each([
  '/category',
  '/category/[category]',
  '/category/[category]/page/[page]'
])('highlights the category link on %s', pathname => {
  useRouter.mockReturnValue({ pathname, query: {} })
  render(<LayoutBase {...profile} />)
  const nav = screen.getByRole('navigation', { name: '主导航' })
  expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent(
    '分类'
  )
})

it('opens both About links directly in the current tab even with a legacy menu', () => {
  useRouter.mockReturnValue({ pathname: '/', query: {} })
  const { container } = render(
    <LayoutBase {...profile}>
      <LayoutIndex {...profile} />
    </LayoutBase>
  )
  for (const name of ['关于', '关于我']) {
    const link = screen.getByRole('link', { name })
    expect(link).toHaveAttribute('href', 'https://me.liuxiao916.com/')
    expect(link).toHaveAttribute('target', '_self')
  }
  expect(container.querySelector('a[href="/about"]')).toBeNull()
})

it('ends the homepage introduction with the personal motto on its own line', () => {
  render(<LayoutIndex {...profile} />)
  expect(screen.getByText(/思想在此同步更新/).textContent).toBe(
    '读一些论文，做一些研究，写一些文字。\n思想在此同步更新。'
  )
})

it.each(['/', '/archive', '/[prefix]/[slug]'])(
  'keeps the sharing motto in the footer on %s',
  pathname => {
    useRouter.mockReturnValue({ pathname, query: {} })
    render(<LayoutBase {...profile} />)
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText('知识的循环始于分享。')).toBeVisible()
    expect(within(footer).getByRole('link', { name: '标签' })).toBeVisible()
    expect(footer.querySelector('a[href*="beian."]')).toBeNull()
  }
)

it.each(['/', '/[prefix]/[slug]'])(
  'links configured filing numbers in the footer on %s',
  pathname => {
    useRouter.mockReturnValue({ pathname, query: {} })
    const config = {
      BEI_AN: '测试ICP备案号',
      BEI_AN_LINK: 'https://beian.miit.gov.cn/',
      BEI_AN_GONGAN: '测试公网安备123456号'
    }
    siteConfig.withImplementation(
      (key, fallback) => config[key] ?? fallback,
      () => {
        render(<LayoutBase {...profile} />)
        const footer = within(screen.getByRole('contentinfo'))
        expect(footer.getByText(config.BEI_AN)).toHaveAttribute(
          'href',
          config.BEI_AN_LINK
        )
        expect(footer.getByText(config.BEI_AN_GONGAN)).toHaveAttribute(
          'href',
          'https://beian.mps.gov.cn/#/query/webSearch?code=123456'
        )
      }
    )
  }
)

it('shows the portrait on the homepage without a preview parameter', () => {
  render(<LayoutIndex {...profile} />)
  expect(screen.getByRole('img', { name: /头像/ })).toHaveTextContent(
    profile.siteInfo.icon
  )
})

it('lists the four profile links in order and opens a mail draft for Email', () => {
  render(<LayoutIndex {...profile} posts={[]} />)
  const links = ['关于我', 'GitHub', '知乎', 'Email'].map(name =>
    screen.getByRole('link', { name })
  )
  expect(within(links[0].parentElement).getAllByRole('link')).toEqual(links)
  expect(links.map(link => link.getAttribute('href'))).toEqual([
    'https://me.liuxiao916.com/',
    'https://github.com/liuxiao916',
    'https://www.zhihu.com/people/wen-dao-zhu-yao-33',
    'mailto:liu.xiao@my.cityu.edu.hk'
  ])
})

it.each(['1', '0'])(
  'keeps the introduction and the full list for avatar=%s',
  avatar => {
    useRouter.mockReturnValue({ query: { avatar } })
    render(<LayoutIndex {...profile} posts={[note, paper]} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '你好，我是 LIU Xiao。'
    )
    expect(screen.getByText(THEME_CONFIG.introduction)).toBeVisible()
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      THEME_CONFIG.github
    )
    const portrait = screen.queryByRole('img', { name: /头像/ })
    if (avatar === '1') expect(portrait).toHaveTextContent('/avatar.jpg')
    else expect(portrait).toBeNull()
    expect(
      screen
        .getAllByRole('listitem')
        .map(row => row.querySelector('a').textContent)
    ).toEqual([note.title, paper.title])
  }
)

it('shows the introduction without a placeholder portrait or any posts', () => {
  render(<LayoutIndex siteInfo={{ icon: '/avatar.svg' }} posts={[]} />)
  expect(screen.getByText(THEME_CONFIG.introduction)).toBeVisible()
  expect(screen.queryByRole('img', { name: /头像/ })).toBeNull()
  expect(screen.getByText('暂时没有文章。')).toBeVisible()
})

it('shows the author summary below the title without expanding the row', () => {
  render(<LayoutIndex posts={[{ ...note, results: ['搜索片段'] }]} />)
  const row = screen.getByRole('listitem')
  expect(within(row).getByText(note.summary)).toBeVisible()
  expect(within(row).queryByRole('button')).toBeNull()
  expect(row).not.toHaveTextContent('搜索片段')
})

it.each([
  { summary: undefined },
  { summary: '   ' },
  { summaryGenerated: true },
  { password: 'protected' }
])('omits the summary line for %j', fields => {
  const post = {
    ...paper,
    description: '描述',
    results: ['搜索片段'],
    ...fields
  }
  render(<LayoutIndex posts={[post]} />)
  const row = screen.getByRole('listitem')
  expect(row.querySelector('p')).toBeNull()
  expect(row).not.toHaveTextContent(/描述|搜索片段|一段随笔摘要/)
  expect(within(row).getByRole('link', { name: paper.title })).toBeVisible()
})

it('preserves the category when moving between pages', () => {
  render(
    <LayoutPostList
      posts={[note]}
      category='随便写写'
      page='2'
      postCount={25}
    />
  )
  const base = '/category/' + encodeURIComponent('随便写写')
  expect(screen.getByText('← 上一页')).toHaveAttribute('href', base)
  expect(screen.getByText('下一页 →')).toHaveAttribute('href', base + '/page/3')
})

it('keeps the site cover independent of the article cover', () => {
  render(
    <LayoutIndex
      posts={[{ ...paper, pageCover: '/post.jpg' }]}
      siteInfo={{ pageCover: '/site/cover.jpg' }}
    />
  )
  expect(screen.getByRole('img', { name: '博客题图' })).toHaveTextContent(
    '/site/cover.jpg'
  )
})

it('keeps original series labels in the article and adjacent links', () => {
  const next = {
    ...note,
    href: '/article/next',
    title: '【学习笔记007】Fast-Planner'
  }
  render(
    <LayoutSlug post={{ ...paper, type: 'Post' }} prev={note} next={next} />
  )
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    paper.title
  )
  expect(screen.getByText(note.title)).toBeVisible()
  expect(screen.getByText(next.title)).toBeVisible()
})

it('shows the full manual subtitle only on the post that supplied it', () => {
  const { rerender } = render(<LayoutSlug post={{ ...note, type: 'Post' }} />)
  expect(screen.getByText(note.summary)).toBeVisible()
  expect(screen.getByText('2026.10.25')).toBeVisible()
  expect(screen.queryByText('本文目录')).toBeNull()
  rerender(
    <LayoutSlug post={{ ...paper, type: 'Post', summaryGenerated: true }} />
  )
  expect(screen.queryByText(note.summary)).toBeNull()
})

it('links both outlines to the actual heading ids and collapses the mobile one', () => {
  const toc = [
    { text: '起因', id: 'h_起因', indentLevel: 1 },
    { text: '实验', id: 'h_实验_2', indentLevel: 2 }
  ]
  const { rerender } = render(
    <LayoutSlug
      post={{ ...paper, type: 'Post', toc, markdownHtml: '<p>研究</p>' }}
    />
  )
  const nav = screen.getByRole('navigation', { name: '本文目录' })
  expect(within(nav).getByRole('link', { name: '起因' })).toHaveAttribute(
    'aria-current',
    'location'
  )
  const mobile = screen.getByText('文章目录').closest('details')
  mobile.open = true
  const target = within(mobile).getByText('实验')
  expect(target).toHaveAttribute('href', '#h_实验_2')
  fireEvent.click(target)
  expect(mobile.open).toBe(false)
  rerender(
    <LayoutSlug
      post={{
        ...paper,
        type: 'Post',
        toc: [{ ...toc[0], id: 'abcd-ef12' }, toc[1]]
      }}
    />
  )
  expect(within(nav).getByText('起因')).toHaveAttribute('href', '#abcdef12')
})

it('collapses only a complete payment footer and preserves the original post', () => {
  const body = '<p><img src="/md-assets/figure.png" alt="论文图"></p>\n'
  const markdownHtml =
    body +
    [
      '<hr>',
      '<p>义父，请我喝杯蜜雪冰城吧。</p>',
      '<p><img src="/md-assets/a.png" alt="a" loading="lazy"></p>',
      '<p><img src="/md-assets/b.png" alt="b" loading="lazy"></p>'
    ].join('\n')
  const post = { ...note, type: 'Post', markdownHtml }
  expect(withoutLegacySupport(post).markdownHtml).toBe(body)
  expect(post.markdownHtml).toBe(markdownHtml)
  for (const html of [
    body,
    markdownHtml.replace('义父', '读者'),
    markdownHtml + '\n<p>后记</p>'
  ]) {
    expect(
      withoutLegacySupport({ ...post, markdownHtml: html }).markdownHtml
    ).toBe(html)
  }
  render(<LayoutSlug post={post} />)
  const toggle = screen.getByText('请我喝一杯')
  expect(toggle.closest('details').open).toBe(false)
  fireEvent.click(toggle)
  expect(screen.getByAltText(/支付宝/)).toBeVisible()
  expect(screen.getByAltText(/微信/)).toHaveAttribute(
    'src',
    site.support.wechat
  )
  expect(screen.getByAltText(/支付宝/)).toHaveAttribute(
    'src',
    site.support.alipay
  )
})

it('shows site support on new articles without any footer, but never on pages', () => {
  const post = { ...note, type: 'Post', markdownHtml: '<p>正文</p>' }
  const { rerender } = render(<LayoutSlug post={post} />)
  expect(withoutLegacySupport(post)).toBe(post)
  expect(screen.getByText(site.support.message)).toBeVisible()
  expect(screen.getByText('请我喝一杯')).toBeVisible()
  expect(screen.getByAltText(/支付宝/)).toHaveAttribute(
    'src',
    site.support.alipay
  )
  rerender(<LayoutSlug post={{ ...post, type: 'Page' }} />)
  expect(screen.queryByText('请我喝一杯')).toBeNull()
})

it('keeps the source Notion blocks intact when grouping the two codes', () => {
  const content = ['intro', 'line', 'text', 'a', 'b']
  const image = id => ({
    value: { type: 'image', id, properties: { source: [[id + '.png']] } }
  })
  const block = {
    note: { value: { content } },
    line: { value: { type: 'divider' } },
    text: {
      value: {
        type: 'text',
        properties: { title: [['义父，请我喝杯蜜雪冰城吧。']] }
      }
    },
    a: image('a'),
    b: image('b')
  }
  const post = { ...note, type: 'Post', blockMap: { block } }
  const body = withoutLegacySupport(post)
  expect(body.blockMap.block.note.value.content).toEqual(['intro'])
  expect(block.note.value.content).toHaveLength(5)
})
