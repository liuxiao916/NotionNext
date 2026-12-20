import { render, screen, within } from '@testing-library/react'
import { useRouter } from 'next/router'
import {
  LayoutBase,
  LayoutIndex,
  LayoutPostList,
  LayoutSlug,
  THEME_CONFIG
} from '@/themes/journal'

jest.mock('next/router', () => ({ useRouter: jest.fn() }))
beforeEach(() => useRouter.mockReturnValue({ query: {} }))

jest.mock('@/lib/config', () => ({
  siteConfig: (key, fallback) => fallback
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
