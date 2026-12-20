import ArticleLock from '@/components/ArticleLock'
import NotionPage from '@/components/NotionPage'
import Link from '@/components/SmartLink'
import dynamic from 'next/dynamic'
import { authorSummary } from './config'
import { Contents } from './Contents'
import { splitSupport, Support } from './Support'
import styles from './journal.module.css'

const Comment = dynamic(() => import('@/components/Comment'), { ssr: false })

export function LayoutSlug(props) {
  const { post, lock, prev, next } = props
  if (lock) return <ArticleLock {...props} />
  if (!post) return null
  const article = post.type === 'Post'
  const summary = article && authorSummary(post)
  const { body, codes } = splitSupport(post)
  const items = (post.toc || [])
    .filter(item => item.id && item.text)
    .map(item => ({
      ...item,
      id: post.markdownHtml ? item.id : item.id.replaceAll('-', '')
    }))
  const hasContents = items.length >= 2
  const longTitle = post.title?.replace(/[^\x00-\x7f]/g, 'xx').length > 40

  return (
    <article
      className={[styles.article, hasContents && styles.withToc]
        .filter(Boolean)
        .join(' ')}
    >
      <header className={styles.headline}>
        {article && (
          <div className={styles.rubric}>
            {post.category ? (
              <Link href={'/category/' + encodeURIComponent(post.category)}>
                {post.category}
              </Link>
            ) : (
              '手记'
            )}
          </div>
        )}
        <h1 className={longTitle ? styles.longTitle : undefined}>
          {post.title}
        </h1>
        {summary && <p className={styles.subtitle}>{summary}</p>}
        {article && (
          <div className={styles.meta}>
            <time dateTime={post.publishDay}>
              {post.publishDay?.replaceAll('-', '.')}
            </time>
            {post.readTime > 0 && <span>约 {post.readTime} 分钟</span>}
            {post.tagItems?.map(({ name }) => (
              <Link key={name} href={'/tag/' + encodeURIComponent(name)}>
                #{name}
              </Link>
            ))}
          </div>
        )}
      </header>
      <div className={styles.reading}>
        {hasContents && <Contents items={items} key={post.id} />}
        <div id='article-wrapper'>
          <NotionPage post={body} />
        </div>
      </div>
      {codes && <Support key={post.id} codes={codes} />}
      {article && (prev || next) && (
        <nav className={styles.around} aria-label='相邻文章'>
          {prev && (
            <Link href={prev.href}>
              <small>← 上一篇</small>
              {prev.title}
            </Link>
          )}
          {next && (
            <Link href={next.href}>
              <small>下一篇 →</small>
              {next.title}
            </Link>
          )}
        </nav>
      )}
      <Comment frontMatter={post} />
    </article>
  )
}
