import { BeiAnGongAn } from '@/components/BeiAnGongAn'
import BeiAnSite from '@/components/BeiAnSite'
import { Moon, Sun } from '@/components/HeroIcons'
import LazyImage from '@/components/LazyImage'
import Link from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { journalMenu, THEME_CONFIG } from './config'
import styles from './journal.module.css'

function ModeSwitch() {
  const { isDarkMode, toggleDarkMode } = useGlobal()
  return (
    <button
      type='button'
      onClick={toggleDarkMode}
      aria-label={isDarkMode ? '切换到浅色' : '切换到深色'}
    >
      {isDarkMode ? <Sun /> : <Moon />}
    </button>
  )
}

function Header({ siteInfo, about }) {
  const { pathname } = useRouter()
  const home = pathname === '/' || pathname === '/page/[page]'
  const category = pathname === '/category' || pathname.startsWith('/category/')
  return (
    <header className={styles.mast}>
      <Link className={styles.logo} href='/'>
        <svg viewBox='0 0 36 36' aria-hidden='true'>
          <path
            d='M4 4V30H19M12 7L32 30M32 7L12 30'
            stroke='currentColor'
            strokeWidth='3.8'
            fill='none'
          />
          <circle cx='32' cy='7' r='4' fill='var(--sun)' />
        </svg>
        {siteInfo?.title || siteConfig('TITLE')}
      </Link>
      <nav aria-label='主导航'>
        <Link href='/' aria-current={home ? 'page' : undefined}>
          首页
        </Link>
        <Link href='/category' aria-current={category ? 'page' : undefined}>
          分类
        </Link>
        <Link
          href='/archive'
          aria-current={pathname === '/archive' ? 'page' : undefined}
        >
          归档
        </Link>
        {about && (
          <Link href={about} target='_self'>
            关于
          </Link>
        )}
      </nav>
      <div className={styles.tools}>
        <Link href='/search' aria-label='搜索'>
          <svg
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.7'
            aria-hidden='true'
          >
            <circle cx='10.5' cy='10.5' r='7.5' />
            <path d='M16 16l6 6' />
          </svg>
        </Link>
        <ModeSwitch />
      </div>
    </header>
  )
}

export function LayoutBase(props) {
  const { children, slotTop, siteInfo } = props
  const home = useRouter().pathname === '/'
  const { menu, about } = journalMenu(props)
  const author = siteConfig('AUTHOR')
  const avatar = siteConfig('AVATAR', siteInfo?.icon)
  return (
    <div id='theme-journal' className={styles.journal}>
      <div className={styles.page}>
        <Header siteInfo={siteInfo} about={about} />
        <main>
          {slotTop}
          {children}
        </main>
        <footer className={styles.footer}>
          <div className={styles.signature}>
            {home ? (
              <span>© {author}</span>
            ) : (
              <div className={styles.author}>
                {avatar && avatar !== '/avatar.svg' && (
                  <LazyImage
                    src={avatar}
                    width={48}
                    height={48}
                    alt={author}
                    loading='lazy'
                  />
                )}
                <div>
                  <strong>{author}</strong>
                  <p>{siteConfig('BIO')}</p>
                </div>
              </div>
            )}
            <span className={styles.motto}>{THEME_CONFIG.footerMotto}</span>
          </div>
          <nav aria-label='更多链接'>
            <Link href='/tag'>标签</Link>
            {menu
              .filter(
                item =>
                  item.href && !item.subMenus?.length && item.href !== '/#'
              )
              .map(item => (
                <Link key={item.href} href={item.href}>
                  {item.title || item.name}
                </Link>
              ))}
            {!home && siteConfig('CONTACT_GITHUB') && (
              <Link href={siteConfig('CONTACT_GITHUB')}>GitHub</Link>
            )}
            {siteConfig('ENABLE_RSS') && <a href='/rss/feed.xml'>RSS</a>}
          </nav>
          <div className={styles.filing}>
            <BeiAnSite />
            <BeiAnGongAn />
          </div>
        </footer>
      </div>
    </div>
  )
}
