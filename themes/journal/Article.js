import ArticleLock from '@/components/ArticleLock'
import NotionPage from '@/components/NotionPage'
import Link from '@/components/SmartLink'
import dynamic from 'next/dynamic'
import styles from './journal.module.css'

const Comment = dynamic(() => import('@/components/Comment'), { ssr: false })

export function LayoutSlug(props) {
  const { post, lock, prev, next } = props
  if (lock) return <ArticleLock {...props} />
  if (!post) return null
  const article = post.type === 'Post'
  return (
    <article className={styles.article}>
      <header>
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
        <h1>{post.title}</h1>
        {article && (
          <div className={styles.meta}>
            <time dateTime={post.publishDay}>{post.publishDay}</time>
            {post.readTime > 0 && <span>约 {post.readTime} 分钟</span>}
            {post.tagItems?.map(({ name }) => (
              <Link key={name} href={'/tag/' + encodeURIComponent(name)}>
                #{name}
              </Link>
            ))}
          </div>
        )}
      </header>
      {post.markdownHtml && post.toc?.length > 2 && (
        <details className={styles.toc}>
          <summary>文章目录</summary>
          {post.toc.map(({ id, text, indentLevel }) => (
            <a
              key={id}
              href={'#' + id}
              style={{ paddingLeft: indentLevel + 'em' }}
            >
              {text}
            </a>
          ))}
        </details>
      )}
      <div id='article-wrapper'>
        <NotionPage post={post} />
      </div>
      {article && (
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
