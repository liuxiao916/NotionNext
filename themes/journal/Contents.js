import { useEffect, useRef, useState } from 'react'
import styles from './journal.module.css'

export function Contents({ items }) {
  const [active, setActive] = useState(items[0].id)
  const list = useRef(null)
  const mobile = useRef(null)

  useEffect(() => {
    const headings = items
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)
    const body = document.getElementById('article-wrapper')
    let frame
    function update() {
      frame = null
      if (!headings.length) return
      const threshold = Math.max(110, window.innerHeight * 0.22)
      let current = headings[0]
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > threshold) break
        current = heading
      }
      setActive(current.id)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    const observer =
      typeof ResizeObserver !== 'undefined' && new ResizeObserver(schedule)
    if (body && observer) observer.observe(body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (observer) observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [items])

  // Follow the reader within long outlines without scrolling the document.
  useEffect(() => {
    const nav = list.current
    const link = nav.querySelector('[aria-current]')
    if (!link) return
    const offset = link.offsetTop - nav.scrollTop
    if (offset < 0 || offset + link.offsetHeight > nav.clientHeight)
      nav.scrollTop = link.offsetTop - nav.clientHeight / 3
  }, [active])

  const base = Math.min(...items.map(item => item.indentLevel || 0))
  const links = items.map(({ id, text, indentLevel = 0 }) => (
    <a
      key={id}
      href={'#' + id}
      style={{ paddingLeft: 1 + (indentLevel - base) * 0.85 + 'em' }}
      aria-current={active === id ? 'location' : undefined}
      onClick={() => {
        mobile.current.open = false
      }}
    >
      {text}
    </a>
  ))

  return (
    <>
      <aside className={styles.sidebar}>
        <strong>本文目录</strong>
        <nav className={styles.outline} ref={list} aria-label='本文目录'>
          {links}
        </nav>
        <a className={styles.backTop} href='#theme-journal'>
          ↑　返回顶部
        </a>
      </aside>
      <details className={styles.mobileToc} ref={mobile}>
        <summary>文章目录</summary>
        <nav className={styles.outline} aria-label='文章目录'>
          {links}
        </nav>
      </details>
    </>
  )
}
