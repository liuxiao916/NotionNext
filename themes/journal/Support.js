import site from '@/content/site.json'
import styles from './journal.module.css'

const legacyMessage = '义父，请我喝杯蜜雪冰城吧。'

// Hide only the exact old sign-off in unconverted exports and Notion posts.
// The site configuration is the sole source of payment addresses.
export function withoutLegacySupport(post) {
  if (post.type !== 'Post') return post
  if (typeof post.markdownHtml === 'string') {
    const html = post.markdownHtml
    const start = html.lastIndexOf('<hr>')
    if (start < 0) return post
    const footer = html.slice(start).trim().split('\n')
    if (footer.length !== 4 || footer[1] !== '<p>' + legacyMessage + '</p>')
      return post
    const image =
      /^<p><img src="(?:\/md-assets\/|https:\/\/)[^"]+" [^>]*><\/p>$/
    if (!footer.slice(2).every(line => image.test(line))) return post
    return { ...post, markdownHtml: html.slice(0, start) }
  }

  const blocks = post.blockMap?.block
  const page = blocks?.[post.id]?.value
  if (!page?.content || page.content.length < 4) return post
  const [rule, text, ...images] = page.content
    .slice(-4)
    .map(id => blocks[id]?.value)
  if (
    rule?.type !== 'divider' ||
    text?.type !== 'text' ||
    text.properties?.title?.[0]?.[0] !== legacyMessage ||
    !images.every(
      image => image?.type === 'image' && image.properties?.source?.[0]?.[0]
    )
  )
    return post

  const value = { ...page, content: page.content.slice(0, -4) }
  const block = { ...blocks, [post.id]: { ...blocks[post.id], value } }
  return { ...post, blockMap: { ...post.blockMap, block } }
}

export function Support() {
  const { message, alipay, wechat } = site.support || {}
  const codes = [alipay, wechat]
  if (
    !codes.every(
      src => typeof src === 'string' && /^(https:\/\/|\/(?!\/))\S+$/.test(src)
    )
  )
    return null
  return (
    <section className={styles.support} aria-label='支持作者'>
      {message && <p>{message}</p>}
      <details>
        <summary>
          <svg
            width='17'
            height='17'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.7'
            aria-hidden='true'
          >
            <path d='M12 21 3.5 12.4C-2 6 6.5-1 12 5.8 17.5-1 26 6 20.5 12.4Z' />
          </svg>
          请我喝一杯
        </summary>
        <div className={styles.codes}>
          {codes.map((src, i) => (
            <a key={src} href={src} target='_blank' rel='noreferrer'>
              <img
                src={src}
                alt={(i ? '微信' : '支付宝') + '收款码，查看原图'}
                loading='lazy'
              />
            </a>
          ))}
        </div>
      </details>
    </section>
  )
}
