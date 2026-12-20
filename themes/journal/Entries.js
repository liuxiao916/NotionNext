import Link from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import styles from './journal.module.css'

function Entry({ post, compactDate }) {
  const date = post.publishDay || ''
  const summary =
    !post.password && !post.summaryGenerated && typeof post.summary === 'string'
      ? post.summary.trim()
      : ''
  const category = Array.isArray(post.category)
    ? post.category[0]
    : post.category
  return (
    <li className={styles.entry}>
      <time dateTime={date}>
        {(compactDate ? date.slice(5) : date).replaceAll('-', '.')}
      </time>
      <div>
        <Link className={styles.title} href={post.href}>
          {post.title}
        </Link>
        {summary && (
          <p className={styles.summary} title={summary}>
            {summary}
          </p>
        )}
      </div>
      {category && (
        <Link
          className={styles.topic}
          href={'/category/' + encodeURIComponent(category)}
        >
          {category}
        </Link>
      )}
    </li>
  )
}

export function Entries({ posts = [], year }) {
  if (!posts.length) return <p className={styles.muted}>暂时没有文章。</p>
  return (
    <ul className={year ? styles.compact : styles.entries}>
      {posts.map(post => (
        <Entry key={post.href} post={post} compactDate={!!year} />
      ))}
    </ul>
  )
}

export function Pager({
  page = 1,
  postCount,
  keyword,
  tag,
  category,
  NOTION_CONFIG
}) {
  const current = Number(page)
  const total = Math.ceil(
    postCount / siteConfig('POSTS_PER_PAGE', 12, NOTION_CONFIG)
  )
  if (
    !(total > 1) ||
    siteConfig('POST_LIST_STYLE', 'page', NOTION_CONFIG) === 'scroll'
  )
    return null
  const base = category
    ? '/category/' + encodeURIComponent(category)
    : tag
      ? '/tag/' + encodeURIComponent(tag)
      : keyword
        ? '/search/' + encodeURIComponent(keyword)
        : ''
  const path = n => (n === 1 ? base || '/' : base + '/page/' + n)
  return (
    <nav className={styles.pager} aria-label='文章分页'>
      {current > 1 && (
        <Link href={path(current - 1)} rel='prev'>
          ← 上一页
        </Link>
      )}
      <span>
        {current} / {total}
      </span>
      {current < total && (
        <Link href={path(current + 1)} rel='next'>
          下一页 →
        </Link>
      )}
    </nav>
  )
}
