import { mapImgUrl } from '@/lib/db/notion/mapImage'
import styles from './journal.module.css'

const invitation = '义父，请我喝杯蜜雪冰城吧。'

// Only move the existing sign-off and its two payment images. Other endings
// (including ordinary figures and captions) remain part of the article.
export function splitSupport(post) {
  if (post.type !== 'Post') return { body: post }
  if (typeof post.markdownHtml === 'string') {
    const html = post.markdownHtml
    const start = html.lastIndexOf('<hr>')
    if (start < 0) return { body: post }
    const footer = html.slice(start).trim().split('\n')
    if (footer.length !== 4 || footer[1] !== '<p>' + invitation + '</p>')
      return { body: post }
    const codes = footer
      .slice(2)
      .map(
        line =>
          /^<p><img src="(\/md-assets\/[\w.-]+)" [^>]*><\/p>$/.exec(line)?.[1]
      )
    if (!codes.every(Boolean)) return { body: post }
    return { body: { ...post, markdownHtml: html.slice(0, start) }, codes }
  }

  const blocks = post.blockMap?.block
  const page = blocks?.[post.id]?.value
  if (!page?.content || page.content.length < 4) return { body: post }
  const [rule, text, ...images] = page.content
    .slice(-4)
    .map(id => blocks[id]?.value)
  if (
    rule?.type !== 'divider' ||
    text?.type !== 'text' ||
    text.properties?.title?.[0]?.[0] !== invitation ||
    !images.every(
      image => image?.type === 'image' && image.properties?.source?.[0]?.[0]
    )
  )
    return { body: post }

  const codes = images.map(image =>
    mapImgUrl(image.properties.source[0][0], image)
  )
  if (!codes.every(Boolean)) return { body: post }
  const value = { ...page, content: page.content.slice(0, -4) }
  const block = { ...blocks, [post.id]: { ...blocks[post.id], value } }
  return { body: { ...post, blockMap: { ...post.blockMap, block } }, codes }
}

export function Support({ codes }) {
  return (
    <section className={styles.support} aria-label='支持作者'>
      <p>{invitation}</p>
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
