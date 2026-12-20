import LazyImage from '@/components/LazyImage'
import Link from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useRouter } from 'next/router'
import { THEME_CONFIG as config, journalMenu } from './config'
import { Entries, Pager } from './Entries'
import Robot from './Robot'
import styles from './journal.module.css'

export { THEME_CONFIG } from './config'
export { LayoutBase } from './Shell'
export { LayoutSlug } from './Article'

function Introduction(props) {
  const { query } = useRouter()
  const showAvatar = ['0', '1'].includes(query.avatar)
    ? query.avatar === '1'
    : config.showAvatar
  const author = siteConfig('AUTHOR', 'LIU Xiao')
  const avatar = siteConfig('AVATAR', props.siteInfo?.icon)
  const cover = props.siteInfo?.pageCover
  const github = siteConfig('CONTACT_GITHUB') || config.github
  const zhihu = siteConfig('CONTACT_ZHIHU') || config.zhihu
  const { about } = journalMenu(props)
  return (
    <section className={styles.intro}>
      <div>
        {showAvatar && avatar && avatar !== '/avatar.svg' && (
          <LazyImage
            className={styles.portrait}
            src={avatar}
            width={76}
            height={76}
            priority
            alt={author + ' 的头像'}
          />
        )}
        <h1>你好，我是 {author}。</h1>
        <p>{config.introduction}</p>
        <p>{config.biography}</p>
        <div className={styles.profileLinks}>
          {about && (
            <Link href={about} target='_self'>
              关于我 <span aria-hidden='true'>↗</span>
            </Link>
          )}
          {github && (
            <Link href={github}>
              GitHub <span aria-hidden='true'>↗</span>
            </Link>
          )}
          {zhihu && (
            <Link href={zhihu}>
              知乎 <span aria-hidden='true'>↗</span>
            </Link>
          )}
          {config.email && (
            <a href={'mailto:' + config.email} title={config.email}>
              Email <span aria-hidden='true'>↗</span>
            </a>
          )}
        </div>
      </div>
      <figure>
        {config.artwork === 'cover' && cover ? (
          <LazyImage
            className={styles.landscape}
            src={cover}
            width={960}
            height={480}
            priority
            alt='博客题图'
          />
        ) : (
          <>
            <Robot />
            <figcaption>Fig. 01　/　四足机器人</figcaption>
          </>
        )}
      </figure>
    </section>
  )
}

export function LayoutIndex(props) {
  const { posts = [] } = props
  const year = posts[0]?.publishDay?.slice(0, 4)
  const sameYear = year && posts.every(p => p.publishDay?.startsWith(year))
  return (
    <>
      <Introduction {...props} />
      <div className={styles.heading}>
        <h2>最近更新</h2>
        <span>{sameYear ? year : <Link href='/archive'>全部归档 →</Link>}</span>
      </div>
      <Entries posts={posts} year={sameYear && year} />
      <Pager {...props} />
    </>
  )
}

export function LayoutPostList(props) {
  const { category, tag, posts, postCount } = props
  return (
    <>
      <div className={styles.heading}>
        <h1>{category || (tag ? '#' + tag : '全部文章')}</h1>
        <span>{postCount} 篇</span>
      </div>
      <Entries posts={posts} />
      <Pager {...props} />
    </>
  )
}

export function LayoutArchive({ archivePosts = {}, postCount }) {
  return (
    <>
      <div className={styles.heading}>
        <h1>文章归档</h1>
        <span>{postCount} 篇</span>
      </div>
      {Object.entries(archivePosts).map(([month, posts]) => (
        <section key={month} id={month} className={styles.month}>
          <h2 className={styles.rubric}>{month.replace('-', ' / ')}</h2>
          <Entries posts={posts} year={month.slice(0, 4)} />
        </section>
      ))}
    </>
  )
}

function Directory({ title, path, options = [] }) {
  return (
    <>
      <div className={styles.heading}>
        <h1>{title}</h1>
      </div>
      <div className={styles.directory}>
        {options.map(({ name, count }) => (
          <Link key={name} href={path + encodeURIComponent(name)}>
            {name} <small>{count}</small>
          </Link>
        ))}
      </div>
    </>
  )
}

export function LayoutTagIndex({ tagOptions }) {
  return <Directory title='标签' path='/tag/' options={tagOptions} />
}

export function LayoutCategoryIndex({ categoryOptions }) {
  return <Directory title='分类' path='/category/' options={categoryOptions} />
}

export function LayoutSearch(props) {
  const router = useRouter()
  function submit(event) {
    event.preventDefault()
    const value = event.currentTarget.elements.keyword.value.trim()
    if (!value) return
    const query = router.query.theme ? { theme: router.query.theme } : {}
    router.push({ pathname: '/search/' + encodeURIComponent(value), query })
  }
  return (
    <>
      <div className={styles.heading}>
        <h1>搜索文章</h1>
        {props.keyword && <span>{props.postCount} 篇</span>}
      </div>
      <form role='search' className={styles.search} onSubmit={submit}>
        <input
          key={props.keyword}
          type='search'
          name='keyword'
          defaultValue={props.keyword}
          required
          placeholder='输入标题、正文或标签中的关键词'
          aria-label='关键词'
        />
        <button type='submit'>搜索 ↗</button>
      </form>
      {props.keyword && (
        <>
          <Entries posts={props.posts} />
          {router.pathname !== '/search' && <Pager {...props} />}
        </>
      )}
    </>
  )
}

export function Layout404() {
  return (
    <div className={styles.heading}>
      <h1>404 · 没找到这一页</h1>
      <Link href='/'>返回首页 →</Link>
    </div>
  )
}
