import NotionPage from '@/components/NotionPage'
import { useEffect, useRef } from 'react'
import styles from './articleBody.module.css'

export default function ArticleBody({ post }) {
  const root = useRef(null)
  const notice = useRef(null)

  useEffect(() => {
    const article = root.current
    const status = notice.current
    let timer
    for (const formula of article.querySelectorAll('[data-latex]')) {
      formula.setAttribute('role', 'button')
      formula.tabIndex = 0
      formula.title = '复制 LaTeX'
      formula.setAttribute('aria-label', '复制 LaTeX ' + formula.dataset.latex)
    }

    async function copyFormula(event) {
      const formula = event.target.closest('[data-latex]')
      if (!formula || event.target.closest('a')) return
      if (event.type === 'keydown') {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (event.repeat) return
      } else if (!window.getSelection()?.isCollapsed) return

      try {
        await navigator.clipboard.writeText(formula.dataset.latex)
        status.textContent = '已复制 LaTeX'
      } catch {
        status.textContent = '复制失败，请检查剪贴板权限'
      }
      clearTimeout(timer)
      timer = setTimeout(() => {
        status.textContent = ''
      }, 1800)
    }

    article.addEventListener('click', copyFormula)
    article.addEventListener('keydown', copyFormula)
    return () => {
      clearTimeout(timer)
      article.removeEventListener('click', copyFormula)
      article.removeEventListener('keydown', copyFormula)
    }
  }, [post.id, post.markdownHtml])

  return (
    <div
      ref={root}
      id='article-wrapper'
      className={styles.body}
      data-prismjs-copy='复制'
      data-prismjs-copy-success='已复制'
      data-prismjs-copy-error='请手动复制'
      data-prismjs-copy-timeout='1800'
    >
      <NotionPage post={post} themedCode />
      <span ref={notice} role='status' className={styles.notice} />
    </div>
  )
}
